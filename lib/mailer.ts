import { Buffer } from "node:buffer";
import net from "node:net";
import tls from "node:tls";
import { getEmailSettings, type EmailSettings } from "@/lib/db";

export type MailResult = {
  status: "disabled" | "sent" | "failed";
  error?: string;
};

export type ContactNotificationInput = {
  firstName: string;
  lastName: string;
  email: string;
  message: string;
  plan?: string;
};

type SmtpSocket = net.Socket | tls.TLSSocket;

class SmtpConnection {
  private buffer = "";
  private pending: Array<{
    resolve: (value: { code: number; message: string }) => void;
    reject: (error: Error) => void;
    timeout: ReturnType<typeof setTimeout>;
  }> = [];

  constructor(private socket: SmtpSocket) {
    this.socket.setEncoding("utf8");
    this.socket.on("data", (chunk) => {
      this.buffer += String(chunk);
      this.flush();
    });
    this.socket.on("error", (error) => {
      this.failAll(error instanceof Error ? error : new Error(String(error)));
    });
  }

  write(line: string) {
    this.socket.write(`${line}\r\n`);
  }

  end() {
    this.socket.end();
  }

  read(timeoutMs = 10000) {
    return new Promise<{ code: number; message: string }>((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error("SMTP server response timed out")), timeoutMs);
      this.pending.push({ resolve, reject, timeout });
      this.flush();
    });
  }

  async command(line: string, expected: number[]) {
    this.write(line);
    const response = await this.read();
    if (!expected.includes(response.code)) {
      throw new Error(`SMTP command failed: ${line.split(" ")[0]} returned ${response.code} ${response.message}`);
    }
    return response;
  }

  private failAll(error: Error) {
    while (this.pending.length > 0) {
      const pending = this.pending.shift();
      if (pending) {
        clearTimeout(pending.timeout);
        pending.reject(error);
      }
    }
  }

  private flush() {
    while (this.pending.length > 0) {
      const response = this.takeResponse();
      if (!response) return;
      const pending = this.pending.shift();
      if (pending) {
        clearTimeout(pending.timeout);
        pending.resolve(response);
      }
    }
  }

  private takeResponse() {
    const endMatch = this.buffer.match(/(^|\r?\n)(\d{3}) [^\r\n]*(\r?\n)/);
    if (!endMatch || endMatch.index === undefined) return null;

    const endIndex = endMatch.index + endMatch[0].length;
    const responseText = this.buffer.slice(0, endIndex);
    this.buffer = this.buffer.slice(endIndex);
    const lines = responseText.trim().split(/\r?\n/);
    const lastLine = lines[lines.length - 1] ?? "";
    return {
      code: Number(lastLine.slice(0, 3)),
      message: lines.map((line) => line.slice(4)).join("\n"),
    };
  }
}

function connectPlain(host: string, port: number) {
  return new Promise<net.Socket>((resolve, reject) => {
    const socket = net.connect({ host, port }, () => resolve(socket));
    socket.setTimeout(15000, () => {
      socket.destroy();
      reject(new Error("SMTP connection timed out"));
    });
    socket.once("error", reject);
  });
}

function connectSecure(host: string, port: number, socket?: net.Socket) {
  return new Promise<tls.TLSSocket>((resolve, reject) => {
    const secureSocket = tls.connect(
      {
        host: socket ? undefined : host,
        port: socket ? undefined : port,
        socket,
        servername: host,
      },
      () => resolve(secureSocket),
    );
    secureSocket.setTimeout(15000, () => {
      secureSocket.destroy();
      reject(new Error("SMTP TLS connection timed out"));
    });
    secureSocket.once("error", reject);
  });
}

function encodeHeader(value: string) {
  const clean = value.replace(/[\r\n]+/g, " ").trim();
  return /^[\x00-\x7F]*$/.test(clean) ? clean : `=?UTF-8?B?${Buffer.from(clean).toString("base64")}?=`;
}

function addressList(value: string) {
  return value
    .split(",")
    .map((address) => address.trim())
    .filter(Boolean);
}

function normalizeAddress(value: string) {
  const match = value.match(/<([^>]+)>/);
  return (match?.[1] ?? value).trim();
}

function buildMessage(settings: EmailSettings, input: ContactNotificationInput, testMode = false) {
  const subject = testMode ? `测试邮件 - ${settings.subject}` : settings.subject;
  const fromName = encodeHeader(settings.fromName || "Sonic Website");
  const fromEmail = normalizeAddress(settings.fromEmail || settings.username);
  const recipients = addressList(settings.notifyTo);
  const body = [
    testMode ? "这是一封后台邮箱服务器测试邮件。" : "网站收到一条新的留言。",
    "",
    `姓名：${input.firstName} ${input.lastName}`.trim(),
    `邮箱：${input.email}`,
    input.plan ? `选择方案：${input.plan}` : "",
    "",
    "留言内容：",
    input.message,
    "",
    `发送时间：${new Date().toLocaleString("zh-CN")}`,
  ]
    .filter((line) => line !== "")
    .join("\n");

  const headers = [
    `From: ${fromName} <${fromEmail}>`,
    `To: ${recipients.join(", ")}`,
    `Reply-To: ${normalizeAddress(input.email)}`,
    `Subject: ${encodeHeader(subject)}`,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: 8bit",
  ];

  return {
    fromEmail,
    recipients: recipients.map(normalizeAddress),
    data: `${headers.join("\r\n")}\r\n\r\n${body}`
      .split(/\r?\n/)
      .map((line) => (line.startsWith(".") ? `.${line}` : line))
      .join("\r\n"),
  };
}

async function sendWithSmtp(settings: EmailSettings, input: ContactNotificationInput, testMode = false) {
  const encryption = settings.encryption || "starttls";
  let socket: SmtpSocket =
    encryption === "ssl"
      ? await connectSecure(settings.host, settings.port)
      : await connectPlain(settings.host, settings.port);
  let connection = new SmtpConnection(socket);

  await connection.read();
  await connection.command(`EHLO ${settings.host}`, [250]);

  if (encryption === "starttls") {
    await connection.command("STARTTLS", [220]);
    socket = await connectSecure(settings.host, settings.port, socket as net.Socket);
    connection = new SmtpConnection(socket);
    await connection.command(`EHLO ${settings.host}`, [250]);
  }

  if (settings.username && settings.password) {
    const token = Buffer.from(`\0${settings.username}\0${settings.password}`).toString("base64");
    await connection.command(`AUTH PLAIN ${token}`, [235]);
  }

  const message = buildMessage(settings, input, testMode);
  await connection.command(`MAIL FROM:<${message.fromEmail}>`, [250]);
  for (const recipient of message.recipients) {
    await connection.command(`RCPT TO:<${recipient}>`, [250, 251]);
  }
  await connection.command("DATA", [354]);
  await connection.command(`${message.data}\r\n.`, [250]);
  await connection.command("QUIT", [221]);
  connection.end();
}

export async function sendContactNotification(input: ContactNotificationInput): Promise<MailResult> {
  const settings = getEmailSettings();
  if (!settings.enabled) return { status: "disabled", error: "邮箱通知未启用" };
  if (!settings.host || !settings.port || !settings.notifyTo || !settings.fromEmail) {
    return { status: "failed", error: "邮箱服务器配置不完整" };
  }

  try {
    await sendWithSmtp(settings, input);
    return { status: "sent" };
  } catch (error) {
    return { status: "failed", error: error instanceof Error ? error.message : String(error) };
  }
}

export async function sendTestNotification(): Promise<MailResult> {
  const settings = getEmailSettings();
  if (!settings.enabled) return { status: "disabled", error: "邮箱通知未启用" };

  try {
    await sendWithSmtp(
      settings,
      {
        firstName: "测试",
        lastName: "管理员",
        email: settings.notifyTo,
        message: "如果你收到这封邮件，说明 SMTP 服务器配置可用。",
      },
      true,
    );
    return { status: "sent" };
  } catch (error) {
    return { status: "failed", error: error instanceof Error ? error.message : String(error) };
  }
}
