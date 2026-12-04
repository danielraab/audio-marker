import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NextIntlClientProvider } from "next-intl";
import { beforeEach, describe, expect, it, vi } from "vitest";
import messages from "~/messages/en.json";
import { AudioListItem } from "./AudioListItem";

const mutate = vi.fn();
const refresh = vi.fn();
let mutationOptions: { onSuccess?: () => void } = {};

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh, push: vi.fn() }),
}));

vi.mock("~/trpc/react", () => ({
  api: {
    audio: {
      deleteAudio: {
        useMutation: (options: { onSuccess?: () => void }) => {
          mutationOptions = options;
          return { mutate, isPending: false };
        },
      },
    },
    playlist: {
      getUserPlaylistsForAudio: {
        useQuery: () => ({ data: [], isLoading: false }),
      },
      addAudioToPlaylist: {
        useMutation: () => ({ mutate: vi.fn(), isPending: false }),
      },
    },
    useUtils: () => ({
      playlist: { getUserPlaylistsForAudio: { invalidate: vi.fn() } },
    }),
  },
}));

const audio = {
  id: "audio-1",
  name: "Morning rehearsal",
  originalFileName: "rehearsal.mp3",
  createdAt: new Date("2026-01-01T10:00:00Z"),
  markerCount: 3,
  isPublic: false,
};

function renderItem() {
  render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <AudioListItem audio={audio} />
    </NextIntlClientProvider>,
  );
}

async function openDeleteDialog() {
  await userEvent.click(screen.getByRole("button", { name: "Audio actions" }));
  await userEvent.click(
    await screen.findByRole("menuitem", { name: "Delete" }),
  );
  return screen.findByRole("dialog", { name: "Delete Audio File" });
}

describe("AudioListItem delete confirmation", () => {
  beforeEach(() => {
    mutate.mockClear();
    refresh.mockClear();
  });

  it("closes without deleting when cancelled", async () => {
    renderItem();
    const dialog = await openDeleteDialog();

    await userEvent.click(
      within(dialog).getByRole("button", { name: "Cancel" }),
    );

    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    expect(mutate).not.toHaveBeenCalled();
  });

  it("closes without deleting on Escape", async () => {
    renderItem();
    await openDeleteDialog();

    await userEvent.keyboard("{Escape}");

    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    expect(mutate).not.toHaveBeenCalled();
  });

  it("deletes the audio on confirm and closes after success", async () => {
    renderItem();
    const dialog = await openDeleteDialog();

    await userEvent.click(
      within(dialog).getByRole("button", { name: "Delete" }),
    );
    expect(mutate).toHaveBeenCalledWith({ id: "audio-1" });

    mutationOptions.onSuccess?.();

    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    expect(refresh).toHaveBeenCalled();
  });

  it("moves focus into the dialog and back to the actions button", async () => {
    renderItem();
    const dialog = await openDeleteDialog();

    await waitFor(() =>
      expect(dialog).toContainElement(document.activeElement as HTMLElement),
    );

    await userEvent.keyboard("{Escape}");

    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: "Audio actions" }),
      ).toHaveFocus(),
    );
  });
});
