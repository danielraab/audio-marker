import { getTranslations } from "next-intl/server";

interface VisibilityBannerProps {
  isPublic: boolean;
  isCreator: boolean;
}

export async function VisibilityBanner({
  isPublic,
  isCreator,
}: VisibilityBannerProps) {
  if (isPublic && !isCreator) return null;

  const backgroundColor = isPublic ? "bg-accent-soft" : "bg-warning-soft";
  const textColor = isPublic ? "text-accent" : "text-warning";
  const borderColor = isPublic ? "border-accent/30" : "border-warning/30";
  const t = await getTranslations("VisibilityBanner");

  return (
    <div
      className={`inline-block p-4 ${backgroundColor} ${textColor} border ${borderColor} rounded-lg mb-4`}
    >
      {isPublic ? (
        <p className="text-sm font-medium">{t("public")}</p>
      ) : (
        <p className="text-sm font-medium">{t("private")}</p>
      )}
    </div>
  );
}
