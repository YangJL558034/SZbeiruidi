"use client";

import { useMemo, useState } from "react";
import { t, type Locale } from "@/lib/i18n";

type ContactData = {
  formTitle: string;
  formDescription: string;
  fields: {
    firstName: string;
    lastName: string;
    email: string;
    message: string;
    submit: string;
  };
};

type FormState = {
  firstName: string;
  lastName: string;
  email: string;
  message: string;
};

export function ContactForm({ data, locale }: { data: ContactData; locale: Locale }) {
  const [values, setValues] = useState<FormState>({ firstName: "", lastName: "", email: "", message: "" });
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [status, setStatus] = useState<{ type: "idle" | "error" | "success"; text: string }>({ type: "idle", text: "" });
  const [submitting, setSubmitting] = useState(false);

  const selectedPlan = useMemo(() => {
    if (typeof window === "undefined") return "";
    const params = new URLSearchParams(window.location.search);
    const plan = params.get("plan") ?? sessionStorage.getItem("sonic-selected-plan") ?? "";
    const discount = sessionStorage.getItem("sonic-discount") ?? "";
    return [plan ? `${t("Selected:", locale)} ${plan.replaceAll("-", " ")}` : "", discount ? `${t("Offer:", locale)} ${discount}` : ""]
      .filter(Boolean)
      .join(" · ");
  }, [locale]);

  function validate(nextValues = values) {
    const nextErrors: Partial<Record<keyof FormState, string>> = {};
    if (!nextValues.firstName.trim()) nextErrors.firstName = t("Required", locale);
    if (!nextValues.lastName.trim()) nextErrors.lastName = t("Required", locale);
    if (!nextValues.email.trim()) nextErrors.email = t("Required", locale);
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nextValues.email)) nextErrors.email = t("Enter a valid email", locale);
    if (!nextValues.message.trim()) nextErrors.message = t("Required", locale);
    return nextErrors;
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setStatus({ type: "error", text: t("Please complete the highlighted fields.", locale) });
      return;
    }

    setSubmitting(true);
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...values, plan: selectedPlan }),
    });
    setSubmitting(false);

    if (!response.ok) {
      setStatus({ type: "error", text: t("Something went wrong. Please try again.", locale) });
      return;
    }

    setValues({ firstName: "", lastName: "", email: "", message: "" });
    setStatus({ type: "success", text: t("Thanks. Your message is ready and our team will get back to you soon.", locale) });
  }

  function updateField(name: keyof FormState, value: string) {
    const nextValues = { ...values, [name]: value };
    setValues(nextValues);
    if (errors[name]) {
      setErrors(validate(nextValues));
    }
  }

  return (
    <form className="contact-form" onSubmit={onSubmit} noValidate>
      <h2>{data.formTitle}</h2>
      <p>{data.formDescription}</p>
      {selectedPlan ? (
        <div className="selected-plan" data-selected-plan>
          {selectedPlan}
        </div>
      ) : null}
      <div className="form-row">
        <label>
          {data.fields.firstName}
          <input
            className={errors.firstName ? "is-invalid" : ""}
            value={values.firstName}
            onChange={(event) => updateField("firstName", event.target.value)}
            placeholder="Jane"
            autoComplete="given-name"
          />
        </label>
        <label>
          {data.fields.lastName}
          <input
            className={errors.lastName ? "is-invalid" : ""}
            value={values.lastName}
            onChange={(event) => updateField("lastName", event.target.value)}
            placeholder="Smith"
            autoComplete="family-name"
          />
        </label>
      </div>
      <label>
        {data.fields.email}
        <input
          className={errors.email ? "is-invalid" : ""}
          value={values.email}
          onChange={(event) => updateField("email", event.target.value)}
          type="email"
          placeholder="example@gmail.com"
          autoComplete="email"
        />
      </label>
      <label>
        {data.fields.message}
        <textarea
          className={errors.message ? "is-invalid" : ""}
          value={values.message}
          onChange={(event) => updateField("message", event.target.value)}
          placeholder={t("Type something...", locale)}
        />
      </label>
      <button className="button button-dark" type="submit" disabled={submitting}>
        {submitting ? t("Sending...", locale) : data.fields.submit}
      </button>
      <p className={`form-status ${status.type === "error" ? "is-error" : ""} ${status.type === "success" ? "is-success" : ""}`} role="status">
        {status.text}
      </p>
    </form>
  );
}
