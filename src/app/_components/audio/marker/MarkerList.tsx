import { Button, Tooltip } from "@heroui/react";
import { Trash2, Brackets, Pencil, Check } from "lucide-react";
import { formatTime } from "~/lib/time";
import { isSection } from "~/lib/marker";
import type { AudioMarker } from "~/types/Audio";
import { useTranslations } from "next-intl";

interface MarkerListProps {
  markers: AudioMarker[];
  onMarkerClick?: (marker: AudioMarker) => void;
  onRemoveMarker?: (markerId: string) => void;
  onToggleEdit?: (markerId: string) => void;
  editingMarkerId?: string | null;
}

export default function MarkerList({
  markers,
  onMarkerClick,
  onRemoveMarker,
  onToggleEdit,
  editingMarkerId,
}: MarkerListProps) {
  const t = useTranslations("MarkerList");

  return (
    <>
      {markers.map((marker) => {
        const markerIsSection = isSection(marker);
        const editLabel =
          editingMarkerId === marker.id ? t("saveChanges") : t("editMarker");
        return (
          <div
            key={marker.id}
            className="flex items-center justify-between p-2 py-1 bg-surface-secondary rounded-lg"
          >
            <div
              className="flex items-center gap-2 flex-1 cursor-pointer hover:bg-default -m-2 p-2 py-1 rounded-lg transition-colors"
              onClick={() => onMarkerClick?.(marker)}
              role="button"
              tabIndex={0}
              onKeyPress={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  onMarkerClick?.(marker);
                }
              }}
            >
              {markerIsSection ? (
                <div
                  className="w-3 h-3 rounded flex-shrink-0"
                  style={{ backgroundColor: marker.color }}
                  title={t("sectionTitle")}
                >
                  <Brackets size={12} className="text-white" />
                </div>
              ) : (
                <div
                  className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{ backgroundColor: marker.color }}
                  title={t("pointMarkerTitle")}
                />
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">{marker.label}</p>
                <p className="text-xs text-muted">
                  {markerIsSection
                    ? `${formatTime(marker.timestamp)} - ${formatTime(marker.endTimestamp)}`
                    : formatTime(marker.timestamp)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {onToggleEdit && (
                <Tooltip>
                  <Button
                    size="sm"
                    variant="ghost"
                    isIconOnly
                    onPress={() => onToggleEdit(marker.id)}
                    aria-label={editLabel}
                  >
                    {editingMarkerId === marker.id ? (
                      <Check size={14} className="text-success" />
                    ) : (
                      <Pencil size={14} className="text-accent" />
                    )}
                  </Button>
                  <Tooltip.Content>{editLabel}</Tooltip.Content>
                </Tooltip>
              )}
              {onRemoveMarker && (
                <Tooltip>
                  <Button
                    size="sm"
                    variant="ghost"
                    isIconOnly
                    onPress={() => onRemoveMarker(marker.id)}
                    aria-label={t("deleteMarker")}
                  >
                    <Trash2 size={14} className="text-danger" />
                  </Button>
                  <Tooltip.Content>{t("deleteMarker")}</Tooltip.Content>
                </Tooltip>
              )}
            </div>
          </div>
        );
      })}
    </>
  );
}
