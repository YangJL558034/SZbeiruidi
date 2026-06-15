"use client";

import { addBlockArrayItemAction, removeBlockArrayItemAction } from "@/app/admin/actions";
import { useRef, useState } from "react";

type JsonPrimitive = string | number | boolean | null;
type JsonValue = JsonPrimitive | JsonValue[] | { [key: string]: JsonValue };
type PathSegment = string | number;

const fieldLabels: Record<string, string> = {
  alt: "图片说明",
  answer: "回答内容",
  badge: "小标签",
  ctaHref: "按钮跳转链接",
  ctaLabel: "按钮文字",
  date: "发布日期",
  description: "说明文字",
  email: "邮箱地址",
  eyebrow: "小标题",
  featured: "设为推荐",
  fields: "表单字段",
  firstName: "名字字段",
  formDescription: "表单说明",
  formTitle: "表单标题",
  groups: "规格分组",
  href: "跳转链接",
  image: "图片地址",
  imageAlt: "图片说明",
  images: "图片列表",
  items: "内容列表",
  kicker: "引导文字",
  lastName: "姓氏字段",
  message: "留言字段",
  meta: "身份说明",
  name: "姓名",
  number: "编号",
  oldPrice: "原价",
  parts: "句子片段",
  phone: "联系电话",
  plan: "方案名称",
  posts: "文章列表",
  price: "价格",
  question: "问题",
  quote: "评价内容",
  reverse: "图片左右对调",
  rows: "规格参数",
  showcaseDescription: "展示说明",
  showcaseSubtitle: "展示副标题",
  showcaseTitle: "展示标题",
  src: "图片地址",
  submit: "提交按钮文字",
  subtitle: "副标题",
  tagline: "标语",
  text: "文字内容",
  title: "标题",
  type: "类型",
  wordmark: "品牌字样",
};

const fieldTips: Record<string, string> = {
  ctaHref: "例如 /pricing 或 /contact。站内链接建议以 / 开头。",
  href: "可以填写站内链接 /about，也可以填写完整网址。",
  image: "填写 public 目录下的图片路径，例如 /assets/images/products/main-product.webp。",
  src: "填写 public 目录下的图片路径。",
  rows: "左侧是参数名称，右侧是参数内容。",
};

function isRecord(value: unknown): value is { [key: string]: JsonValue } {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalize(value: unknown): JsonValue {
  if (value === null) return null;
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") return value;
  if (Array.isArray(value)) return value.map(normalize);
  if (typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, normalize(child)]));
  }
  return "";
}

function getAtPath(value: JsonValue, path: PathSegment[]): JsonValue | undefined {
  return path.reduce<JsonValue | undefined>((current, segment) => {
    if (current === undefined) return undefined;
    if (Array.isArray(current)) return current[Number(segment)];
    if (isRecord(current)) return current[String(segment)];
    return undefined;
  }, value);
}

function updateAtPath(value: JsonValue, path: PathSegment[], nextValue: JsonValue): JsonValue {
  if (path.length === 0) return nextValue;
  const [segment, ...rest] = path;
  if (Array.isArray(value)) {
    const copy = [...value];
    copy[Number(segment)] = updateAtPath(copy[Number(segment)] ?? "", rest, nextValue);
    return copy;
  }
  const copy = isRecord(value) ? { ...value } : {};
  copy[String(segment)] = updateAtPath(copy[String(segment)] ?? "", rest, nextValue);
  return copy;
}

function makeEmptyValue(sample: JsonValue | undefined): JsonValue {
  if (Array.isArray(sample)) return sample.length > 0 ? sample.map(makeEmptyValue) : [];
  if (isRecord(sample)) {
    return Object.fromEntries(Object.entries(sample).map(([key, value]) => [key, makeEmptyValue(value)]));
  }
  if (typeof sample === "number") return 0;
  if (typeof sample === "boolean") return false;
  return "";
}

function makeNewArrayItem(segment: PathSegment | undefined, path: PathSegment[], sample: JsonValue | undefined): JsonValue {
  const key = String(segment ?? path[path.length - 1] ?? "").toLowerCase();
  if (sample !== undefined) {
    const empty = makeEmptyValue(sample);
    if (isRecord(empty) && (key === "images" || key.includes("image"))) {
      return { src: "", alt: "", ...empty };
    }
    return empty;
  }
  if (key === "images" || key.includes("image")) return { src: "", alt: "" };
  if (key === "rows") return ["", ""];
  if (key === "parts") return { text: "" };
  if (key === "posts") return { title: "", date: "", image: "", href: "" };
  if (key === "fields") return { label: "", name: "", type: "text" };
  return { title: "", description: "" };
}

function labelFor(segment: PathSegment | undefined, path: PathSegment[]) {
  if (typeof segment === "number") {
    const parent = path[path.length - 2];
    if (parent === "rows") return `参数 ${segment + 1}`;
    if (path.includes("rows")) return segment === 0 ? "参数名称" : "参数内容";
    return `第 ${segment + 1} 项`;
  }
  if (!segment) return "";
  return fieldLabels[segment] ?? segment;
}

function isLongText(segment: PathSegment | undefined, value: string) {
  const key = String(segment ?? "");
  return (
    value.length > 80 ||
    ["answer", "description", "formDescription", "message", "quote", "showcaseDescription", "tagline"].includes(key)
  );
}

function isImageField(segment: PathSegment | undefined, value: string) {
  const key = String(segment ?? "").toLowerCase();
  if (key.includes("alt")) return false;
  return Boolean(value) && (key.includes("image") || key === "src" || key.includes("poster")) && value.startsWith("/") && !isVideoFile(value);
}

function isVideoFile(value: string) {
  return /\.(mp4|webm|ogv|ogg|mov)$/i.test(value);
}

function isVideoField(segment: PathSegment | undefined, value: string) {
  const key = String(segment ?? "").toLowerCase();
  if (key.includes("alt")) return false;
  return Boolean(value) && (key.includes("video") || key.includes("media") || key === "src" || key.includes("image")) && value.startsWith("/") && isVideoFile(value);
}

function isMediaField(segment: PathSegment | undefined) {
  const key = String(segment ?? "").toLowerCase();
  if (key.includes("alt")) return false;
  return key.includes("image") || key.includes("video") || key.includes("media") || key.includes("poster") || key === "src";
}

function itemTitle(item: JsonValue, index: number) {
  if (!isRecord(item)) return `第 ${index + 1} 项`;
  const title = item.title || item.label || item.question || item.plan || item.name || item.text;
  return typeof title === "string" && title.trim() ? title : `第 ${index + 1} 项`;
}

function encodeArrayIntent(path: PathSegment[], index?: number) {
  return JSON.stringify({ path: path.map(String).join("."), index });
}

export function VisualDataEditor({ name, initialValue }: { name: string; initialValue: unknown }) {
  const [value, setValue] = useState<JsonValue>(() => normalize(initialValue));
  const [uploadStatus, setUploadStatus] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState("");
  const [highlightKey, setHighlightKey] = useState("");
  const feedbackTimer = useRef<number | undefined>(undefined);
  const highlightTimer = useRef<number | undefined>(undefined);

  function showFeedback(message: string) {
    setFeedback(message);
    if (feedbackTimer.current) window.clearTimeout(feedbackTimer.current);
    feedbackTimer.current = window.setTimeout(() => setFeedback(""), 2600);
  }

  function setField(path: PathSegment[], nextValue: JsonValue) {
    setValue((current) => updateAtPath(current, path, nextValue));
  }

  function addArrayItem(path: PathSegment[], segment?: PathSegment) {
    let nextHighlightKey = [...path, 0].join(".");
    setValue((currentValue) => {
      const current = getAtPath(currentValue, path);
      if (!Array.isArray(current)) return currentValue;
      const sample = current[0] ?? current[current.length - 1];
      nextHighlightKey = [...path, current.length].join(".");
      return updateAtPath(currentValue, path, [...current, makeNewArrayItem(segment, path, sample)]);
    });
    setHighlightKey(nextHighlightKey);
    if (highlightTimer.current) window.clearTimeout(highlightTimer.current);
    highlightTimer.current = window.setTimeout(() => setHighlightKey(""), 1800);
    showFeedback("已添加一项，新的内容就在列表最上方。编辑完成后点击“保存本板块”生效。");
  }

  function removeArrayItem(path: PathSegment[], index: number) {
    setValue((currentValue) => {
      const current = getAtPath(currentValue, path);
      if (!Array.isArray(current)) return currentValue;
      return updateAtPath(
        currentValue,
        path,
        current.filter((_, currentIndex) => currentIndex !== index),
      );
    });
    showFeedback("已删除这一项，点击“保存本板块”后前台才会同步更新。");
  }

  async function uploadFile(path: PathSegment[], file: File) {
    const key = path.join(".");
    const formData = new FormData();
    formData.append("file", file);
    setUploadStatus((current) => ({ ...current, [key]: "正在上传..." }));

    try {
      const response = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const result = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !result.url) {
        setUploadStatus((current) => ({ ...current, [key]: result.error || "上传失败" }));
        return;
      }
      setField(path, result.url);
      setUploadStatus((current) => ({ ...current, [key]: "已上传并填入路径" }));
    } catch {
      setUploadStatus((current) => ({ ...current, [key]: "上传失败，请重试" }));
    }
  }

  function renderNode(node: JsonValue, path: PathSegment[], segment?: PathSegment) {
    if (Array.isArray(node)) {
      if (segment === "rows") {
        return (
          <div className="visual-array visual-array-rows" key={path.join(".")}>
            <div className="visual-array-head">
              <div>
                <strong>规格参数</strong>
                <small>左侧填写参数名称，右侧填写参数内容。</small>
              </div>
              <button
                className="visual-add-button"
                formAction={addBlockArrayItemAction.bind(null, encodeArrayIntent(path))}
                type="submit"
              >
                添加参数
              </button>
            </div>
            {node.length === 0 ? <p className="visual-empty">暂无参数，点击“添加参数”创建。</p> : null}
            {node.map((item, index) => {
              const row = Array.isArray(item) ? item : ["", ""];
              const itemKey = [...path, index].join(".");
              return (
                <div
                  className={`spec-row-editor ${highlightKey === itemKey ? "is-new" : ""}`}
                  data-visual-item-key={itemKey}
                  key={`${path.join(".")}-${index}`}
                >
                  <strong>参数 {index + 1}</strong>
                  <label className="visual-field">
                    <span>参数名称</span>
                    <input value={String(row[0] ?? "")} onChange={(event) => setField([...path, index, 0], event.target.value)} />
                  </label>
                  <label className="visual-field">
                    <span>参数内容</span>
                    <input value={String(row[1] ?? "")} onChange={(event) => setField([...path, index, 1], event.target.value)} />
                  </label>
                  <button
                    className="visual-delete-button"
                    formAction={removeBlockArrayItemAction.bind(null, encodeArrayIntent(path, index))}
                    type="submit"
                  >
                    删除
                  </button>
                </div>
              );
            })}
          </div>
        );
      }

      return (
        <div className="visual-array" key={path.join(".")}>
          <div className="visual-array-head">
            <div>
              <strong>{labelFor(segment, path)}</strong>
              {fieldTips[String(segment ?? "")] ? <small>{fieldTips[String(segment ?? "")]}</small> : null}
            </div>
            <button
              className="visual-add-button"
              formAction={addBlockArrayItemAction.bind(null, encodeArrayIntent(path))}
              type="submit"
            >
              添加一项
            </button>
          </div>
          {node.length === 0 ? <p className="visual-empty">暂无内容，点击“添加一项”创建。</p> : null}
          {node.map((item, index) => (
            <div
              className={`visual-array-item ${highlightKey === [...path, index].join(".") ? "is-new" : ""}`}
              data-visual-item-key={[...path, index].join(".")}
              key={`${path.join(".")}-${index}`}
            >
              <div className="visual-array-item-head">
                <span>{itemTitle(item, index)}</span>
                <button
                  className="visual-delete-button"
                  formAction={removeBlockArrayItemAction.bind(null, encodeArrayIntent(path, index))}
                  type="submit"
                >
                  删除这一项
                </button>
              </div>
              {renderNode(item, [...path, index], index)}
            </div>
          ))}
        </div>
      );
    }

    if (isRecord(node)) {
      const entries = Object.entries(node);
      return (
        <div className={path.length === 0 ? "visual-editor-grid" : "visual-object"} key={path.join(".")}>
          {path.length > 0 && typeof segment === "string" ? <h4>{labelFor(segment, path)}</h4> : null}
          {entries.map(([key, child]) => {
            const wrapClassName = [
              "visual-field-wrap",
              Array.isArray(child) ? "is-array-field" : "",
              isRecord(child) ? "is-object-field" : "",
            ]
              .filter(Boolean)
              .join(" ");

            return (
              <div className={wrapClassName} data-field-key={key} key={[...path, key].join(".")}>
                {renderNode(child, [...path, key], key)}
              </div>
            );
          })}
        </div>
      );
    }

    if (typeof node === "boolean") {
      const fieldKey = path.join(".");
      return (
        <label className="visual-check">
          <input name={`field:${fieldKey}`} type="hidden" value="false" />
          <input
            checked={node}
            name={`field:${fieldKey}`}
            onChange={(event) => setField(path, event.target.checked)}
            type="checkbox"
            value="true"
          />
          <span>{labelFor(segment, path)}</span>
        </label>
      );
    }

    if (typeof node === "number") {
      const fieldKey = path.join(".");
      return (
        <label className="visual-field">
          <span>{labelFor(segment, path)}</span>
          <input
            name={`field:${fieldKey}`}
            type="number"
            value={node}
            onChange={(event) => setField(path, Number(event.target.value))}
          />
        </label>
      );
    }

    const text = node ?? "";
    const tip = fieldTips[String(segment ?? "")];
    const fieldKey = path.join(".");
    const canUpload = isMediaField(segment);
    const textValue = String(text);
    return (
      <label className="visual-field">
        <span>{labelFor(segment, path)}</span>
        {isLongText(segment, String(text)) ? (
          <textarea name={`field:${fieldKey}`} value={textValue} onChange={(event) => setField(path, event.target.value)} />
        ) : (
          <input
            name={`field:${fieldKey}`}
            placeholder={canUpload ? "选择文件并保存后自动生成" : undefined}
            value={textValue}
            onChange={(event) => setField(path, event.target.value)}
          />
        )}
        {tip ? <small>{tip}</small> : null}
        {canUpload ? (
          <div className="media-upload-control">
            <input
              accept="image/*,video/mp4,video/webm,video/ogg,video/quicktime"
              name={`mediaUpload:${fieldKey}`}
              type="file"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) {
                  setUploadStatus((current) => ({
                    ...current,
                    [fieldKey]: "已选择文件，点击底部“保存本板块”后自动上传",
                  }));
                }
              }}
            />
            <small>不用手填地址。选择本地图片或视频后，点击底部“保存本板块”，系统会自动上传并写入地址。</small>
            {uploadStatus[fieldKey] ? <em>{uploadStatus[fieldKey]}</em> : null}
          </div>
        ) : null}
        {isImageField(segment, textValue) ? <img src={textValue} alt="" /> : null}
        {isVideoField(segment, textValue) ? <video src={textValue} autoPlay controls loop muted playsInline /> : null}
      </label>
    );
  }

  return (
    <div className="visual-editor">
      <input type="hidden" name={name} value={JSON.stringify(value, null, 2)} />
      {feedback ? (
        <div className="visual-editor-feedback" role="status">
          {feedback}
        </div>
      ) : null}
      {renderNode(value, [])}
    </div>
  );
}
