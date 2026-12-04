"use client";

import { Avatar, Dropdown, type Key, Label } from "@heroui/react";
import { User, UserRound, LogIn, LogOut, Settings } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { authClient } from "~/lib/authClient";

export default function UserMenu() {
  const { data: session, isPending } = authClient.useSession();
  const router = useRouter();
  const t = useTranslations("Navbar.UserMenu");

  const handleSignOut = async () => {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  };

  const handleAction = (key: Key) => {
    switch (key) {
      case "profile":
        router.push("/profile");
        break;
      case "settings":
        router.push("/settings");
        break;
      case "signout":
        void handleSignOut();
        break;
      case "signin":
        router.push("/signin");
        break;
    }
  };

  if (isPending) {
    return <div className="h-8 w-8 animate-pulse rounded-full bg-default" />;
  }

  const user = session?.user;

  return (
    <Dropdown>
      <Dropdown.Trigger
        aria-label={user ? t("userMenuAriaLabel") : t("authMenuAriaLabel")}
        className="rounded-full transition-transform hover:scale-105"
      >
        <Avatar size="sm">
          {user?.image && (
            <Avatar.Image
              alt={user.name || user.email || t("fallbackName")}
              src={user.image}
            />
          )}
          <Avatar.Fallback>
            <User className="h-4 w-4" />
          </Avatar.Fallback>
        </Avatar>
      </Dropdown.Trigger>
      <Dropdown.Popover placement="bottom end">
        {user && (
          <div className="px-3 pt-3 pb-1">
            <p className="text-sm font-semibold">{t("signedInAs")}</p>
            <p className="text-sm font-semibold">{user.email}</p>
          </div>
        )}
        <Dropdown.Menu
          // Remount on sign-in/out: React Aria throws if an item's id changes in place.
          key={user ? "user" : "guest"}
          aria-label={user ? t("userMenuAriaLabel") : t("authMenuAriaLabel")}
          onAction={handleAction}
        >
          {user ? (
            <>
              <Dropdown.Item id="profile" textValue={t("profile")}>
                <UserRound className="size-4 shrink-0 text-muted" />
                <Label>{t("profile")}</Label>
              </Dropdown.Item>
              {user.isAdmin ? (
                <Dropdown.Item id="settings" textValue={t("settings")}>
                  <Settings className="size-4 shrink-0 text-muted" />
                  <Label>{t("settings")}</Label>
                </Dropdown.Item>
              ) : null}
              <Dropdown.Item
                id="signout"
                textValue={t("signOut")}
                variant="danger"
              >
                <LogOut className="size-4 shrink-0 text-danger" />
                <Label>{t("signOut")}</Label>
              </Dropdown.Item>
            </>
          ) : (
            <Dropdown.Item id="signin" textValue={t("signIn")}>
              <LogIn className="size-4 shrink-0 text-muted" />
              <Label>{t("signIn")}</Label>
            </Dropdown.Item>
          )}
        </Dropdown.Menu>
      </Dropdown.Popover>
    </Dropdown>
  );
}
