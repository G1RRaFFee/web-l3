"use client";

interface PrivacyPolicyActionsProps {
  title?: string;
};

export const PrivacyPolicyActions = ({
  title = "Политика конфиденциальности",
}: PrivacyPolicyActionsProps) => {
  const handleOpenPolicy = async () => {
    const response = await fetch("/privacy-policy");
    const text = await response.text();

    const newWindow = window.open("", "_blank", "width=900,height=700,resizable=1");

    if (!newWindow) {
      return;
    }

    const escapedText = text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\n/g, "<br>");

    newWindow.document.write(`
      <!DOCTYPE html>
      <html lang="ru">
        <head>
          <meta charset="UTF-8" />
          <title>${title}</title>
        </head>
        <body style="font-family: Arial, sans-serif; padding: 24px; line-height: 1.6; color: #111827;">
          <h1 style="margin-bottom: 16px;">${title}</h1>
          <div>${escapedText}</div>
        </body>
      </html>
    `);

    newWindow.document.close();
  };

  const handleDownloadPolicy = async () => {
    const response = await fetch("/privacy-policy");
    const text = await response.text();

    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const objectUrl = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = "privacy-policy.txt";
    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(objectUrl);
  };

  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <button
        type="button"
        aria-label="Открыть политику конфиденциальности"
        onClick={handleOpenPolicy}
        className="rounded-xl border border-slate-300 px-4 py-3 font-medium text-slate-700 transition-colors hover:bg-slate-50"
      >
        Открыть политику
      </button>

      <button
        type="button"
        aria-label="Скачать политику конфиденциальности"
        onClick={handleDownloadPolicy}
        className="rounded-xl bg-slate-900 px-4 py-3 font-medium text-white transition-opacity hover:opacity-90"
      >
        Скачать .txt
      </button>
    </div>
  );
};