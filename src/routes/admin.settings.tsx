import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import type { SiteSettings } from "@/types/cms";
import {
  AdminCard,
  AdminField,
  AdminFormActions,
  AdminFetchingBar,
  AdminPageHeader,
  adminInputClass,
} from "@/components/admin/AdminUi";
import { useAdminSiteSettings, useSaveSiteSettings } from "@/hooks/use-admin-cms";
import { formatAdminFirestoreError } from "@/lib/cms/admin-service";
import {
  SITE_NAME,
  SITE_LOGO_URL,
  SITE_CONTACT_EMAIL,
  SITE_CONTACT_PHONE,
  SITE_CONTACT_PHONE_SA,
  SITE_WHATSAPP_NUMBER,
  SITE_WHATSAPP_MESSAGE,
  SITE_ADDRESS,
  SITE_TAGLINE,
} from "@/lib/site-config";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import { AdminPublishRefreshButton } from "@/components/admin/AdminPublishRefreshButton";
import { useAdminI18n } from "@/providers/admin-i18n";

export const Route = createFileRoute("/admin/settings")({
  component: AdminSettingsPage,
});

const defaults: SiteSettings = {
  siteName: SITE_NAME,
  tagline: SITE_TAGLINE,
  logoUrl: SITE_LOGO_URL,
  faviconUrl: "/favicon.ico",
  contactEmail: SITE_CONTACT_EMAIL,
  contactPhone: SITE_CONTACT_PHONE,
  contactPhoneSa: SITE_CONTACT_PHONE_SA,
  whatsappNumber: SITE_WHATSAPP_NUMBER,
  whatsappMessage: SITE_WHATSAPP_MESSAGE,
  address: SITE_ADDRESS,
  socialLinks: {},
  integrations: {},
  robotsTxt:
    "User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /admin/\nDisallow: /api/\nDisallow: /api\n\nSitemap: https://www.top1markting.com/sitemap.xml",
  headerNav: [],
  footerNav: [],
};

function AdminSettingsPage() {
  const { a, locale } = useAdminI18n();
  const { data, isFetching } = useAdminSiteSettings();
  const save = useSaveSiteSettings();
  const [form, setForm] = useState<SiteSettings>(defaults);
  const [saveError, setSaveError] = useState("");
  const [saveOk, setSaveOk] = useState(false);

  useEffect(() => {
    if (data) setForm({ ...defaults, ...data });
  }, [data]);

  const patch = (p: Partial<SiteSettings>) => {
    setSaveOk(false);
    setForm((f) => ({ ...f, ...p }));
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaveError("");
    setSaveOk(false);
    try {
      await save.mutateAsync({
        ...form,
        logoUrl: SITE_LOGO_URL,
        faviconUrl: "/favicon.ico",
      });
      setSaveOk(true);
    } catch (err) {
      setSaveError(formatAdminFirestoreError(err, locale));
    }
  }

  return (
    <div className="w-full max-w-5xl lg:max-w-6xl">
      <AdminFetchingBar show={isFetching && !data} />
      <div className="mb-4 flex justify-end">
        <AdminPublishRefreshButton />
      </div>
      <AdminPageHeader title={a.settingsTitle} description={a.settingsDesc} />
      {saveError && (
        <div className="mb-4 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {saveError}
        </div>
      )}
      {saveOk && (
        <div className="mb-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-800">
          {a.settingsSaved}
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-6">
        <AdminCard className="space-y-5">
          <div className="grid gap-4 lg:grid-cols-2">
            <AdminField label={a.settingsSiteName} id="siteName">
              <input
                id="siteName"
                value={form.siteName}
                onChange={(e) => patch({ siteName: e.target.value })}
                className={adminInputClass()}
              />
            </AdminField>
            <AdminField label={a.settingsTagline} id="tagline">
              <input
                id="tagline"
                value={form.tagline}
                onChange={(e) => patch({ tagline: e.target.value })}
                className={adminInputClass()}
              />
            </AdminField>
          </div>

          <div className="grid gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-start">
            <ImageUploadField
              id="heroImageUrl"
              label={a.settingsHero}
              folder="hero"
              value={form.heroImageUrl ?? ""}
              onChange={(heroImageUrl) => patch({ heroImageUrl })}
            />
            <AdminField label={a.settingsHeroAlt} id="heroImageAlt">
              <input
                id="heroImageAlt"
                value={form.heroImageAlt ?? ""}
                onChange={(e) => patch({ heroImageAlt: e.target.value })}
                placeholder={a.settingsHeroAltPh}
                className={adminInputClass()}
              />
            </AdminField>
            <ImageUploadField
              id="heroImageUrlEn"
              label={a.settingsHeroEn}
              folder="hero"
              value={form.heroImageUrlEn ?? ""}
              onChange={(heroImageUrlEn) => patch({ heroImageUrlEn })}
            />
            <AdminField label={a.settingsHeroAltEn} id="heroImageAltEn">
              <input
                id="heroImageAltEn"
                dir="ltr"
                value={form.heroImageAltEn ?? ""}
                onChange={(e) => patch({ heroImageAltEn: e.target.value })}
                placeholder="English alt text for the hero image"
                className={adminInputClass("text-start")}
              />
            </AdminField>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-2">
            <AdminField label={a.settingsEmail} id="contactEmail">
              <input
                id="contactEmail"
                dir="ltr"
                type="email"
                value={form.contactEmail}
                onChange={(e) => patch({ contactEmail: e.target.value })}
                className={adminInputClass("text-start")}
              />
            </AdminField>
            <AdminField label={a.settingsWhatsapp} id="whatsapp">
              <input
                id="whatsapp"
                dir="ltr"
                value={form.whatsappNumber}
                onChange={(e) => patch({ whatsappNumber: e.target.value })}
                placeholder={SITE_WHATSAPP_NUMBER}
                className={adminInputClass("text-start")}
              />
            </AdminField>
            <AdminField label={a.settingsPhoneAe} id="contactPhone">
              <input
                id="contactPhone"
                dir="ltr"
                value={form.contactPhone}
                onChange={(e) => patch({ contactPhone: e.target.value })}
                placeholder={SITE_CONTACT_PHONE}
                className={adminInputClass("text-start")}
              />
            </AdminField>
            <AdminField label={a.settingsPhoneSa} id="contactPhoneSa">
              <input
                id="contactPhoneSa"
                dir="ltr"
                value={form.contactPhoneSa ?? SITE_CONTACT_PHONE_SA}
                onChange={(e) => patch({ contactPhoneSa: e.target.value })}
                placeholder={SITE_CONTACT_PHONE_SA}
                className={adminInputClass("text-start")}
              />
            </AdminField>
          </div>

          <AdminField label={a.settingsWaMessage} id="whatsappMessage">
            <textarea
              id="whatsappMessage"
              rows={3}
              value={form.whatsappMessage ?? SITE_WHATSAPP_MESSAGE}
              onChange={(e) => patch({ whatsappMessage: e.target.value })}
              className={adminInputClass()}
              placeholder={SITE_WHATSAPP_MESSAGE}
            />
            <p className="mt-1.5 text-xs text-muted-foreground">{a.settingsWaMessageHint}</p>
          </AdminField>

          <div className="grid gap-4 lg:grid-cols-2">
            <AdminField label={a.settingsAddress} id="address">
              <input
                id="address"
                value={form.address}
                onChange={(e) => patch({ address: e.target.value })}
                className={adminInputClass()}
              />
            </AdminField>
            <AdminField label="Google Analytics ID" id="ga">
              <input
                id="ga"
                dir="ltr"
                value={form.integrations.googleAnalyticsId ?? ""}
                onChange={(e) =>
                  patch({
                    integrations: { ...form.integrations, googleAnalyticsId: e.target.value },
                  })
                }
                className={adminInputClass("text-start")}
              />
            </AdminField>
            <AdminField label="Meta Pixel ID" id="meta-pixel">
              <input
                id="meta-pixel"
                dir="ltr"
                value={form.integrations.metaPixelId ?? ""}
                onChange={(e) =>
                  patch({
                    integrations: { ...form.integrations, metaPixelId: e.target.value },
                  })
                }
                className={adminInputClass("text-start")}
              />
            </AdminField>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <AdminField label="Facebook" id="facebook">
              <input
                id="facebook"
                dir="ltr"
                value={form.socialLinks.facebook ?? ""}
                onChange={(e) =>
                  patch({ socialLinks: { ...form.socialLinks, facebook: e.target.value } })
                }
                className={adminInputClass("text-start")}
              />
            </AdminField>
            <AdminField label="Instagram" id="instagram">
              <input
                id="instagram"
                dir="ltr"
                value={form.socialLinks.instagram ?? ""}
                onChange={(e) =>
                  patch({ socialLinks: { ...form.socialLinks, instagram: e.target.value } })
                }
                className={adminInputClass("text-start")}
              />
            </AdminField>
            <AdminField label="Twitter / X" id="twitter">
              <input
                id="twitter"
                dir="ltr"
                value={form.socialLinks.twitter ?? ""}
                onChange={(e) =>
                  patch({ socialLinks: { ...form.socialLinks, twitter: e.target.value } })
                }
                className={adminInputClass("text-start")}
              />
            </AdminField>
            <AdminField label="LinkedIn" id="linkedin">
              <input
                id="linkedin"
                dir="ltr"
                value={form.socialLinks.linkedin ?? ""}
                onChange={(e) =>
                  patch({ socialLinks: { ...form.socialLinks, linkedin: e.target.value } })
                }
                className={adminInputClass("text-start")}
              />
            </AdminField>
          </div>
        </AdminCard>
        <AdminFormActions saving={save.isPending} />
      </form>
    </div>
  );
}
