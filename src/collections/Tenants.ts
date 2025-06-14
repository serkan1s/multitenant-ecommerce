import { isSuperAdmin } from "@/lib/access";
import type { CollectionConfig } from "payload";

export const Tenants: CollectionConfig = {
  slug: "tenants",
  access: {
    read: () => true,
    create: ({ req }) => isSuperAdmin(req.user),
    delete: ({ req }) => isSuperAdmin(req.user),
  },
  admin: {
    useAsTitle: "slug",
  },
  fields: [
    {
      name: "name",
      required: true,
      type: "text",
      label: "Store Name",
      admin: {
        description: "This is the name of the store (e.g. Antonio's Store)",
      },
    },

    {
      name: "slug",
      type: "text",
      index: true,
      required: true,
      unique: true,
      access: {
        update: ({ req }) => isSuperAdmin(req.user),
      },
      admin: {
        description:
          "This is the subdomain for the store (e.g. [slug].funroad.com) ",
      },
    },
    {
      name: "image",
      type: "upload",
      relationTo: "media",
    },
    {
      name: "stripeAccountId",
      type: "text",
      required: true,
      access: {
        update: ({ req }) => isSuperAdmin(req.user),
      },
      admin: {
        description: "Stripe Account ID associated with your shop",
      },
    },
    {
      name: "stripeDetailsSubmitted",
      type: "checkbox",
      access: {
        update: ({ req }) => isSuperAdmin(req.user),
      },
      admin: {
        description:
          "You cannot crete products until you submit your Stripe details",
      },
    },
    {
      name: "customDomain",
      type: "text",
      unique: true,
      hooks: {
        beforeChange: [
          async ({ value, previousValue, originalDoc }) => {
            const token = process.env.VERCEL_API_TOKEN;
            const projectName = "prj_dl9NN8RxAS8nZlWQgx2DkBHJcU3V";

            const oldDomain = previousValue || originalDoc?.customDomain;

            // Eğer domain değişmişse
            if (value !== oldDomain) {
              // 1. Eski domain varsa sil
              if (oldDomain) {
                const deleteRes = await fetch(
                  `https://api.vercel.com/v9/projects/${projectName}/domains/${oldDomain}`,
                  {
                    method: "DELETE",
                    headers: {
                      Authorization: `Bearer ${token}`,
                    },
                  }
                );

                const deleteData = await deleteRes.json();

                if (!deleteRes.ok && deleteData?.error?.code !== "not_found") {
                  throw new Error(
                    `Vercel eski domain silme hatası: ${deleteData?.error?.message || "Bilinmeyen hata"}`
                  );
                }
              }

              // 2. Yeni domain varsa ekle
              if (value) {
                const res = await fetch(
                  `https://api.vercel.com/v10/projects/${projectName}/domains`,
                  {
                    method: "POST",
                    headers: {
                      Authorization: `Bearer ${token}`,
                      "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ name: value }),
                  }
                );

                const data = await res.json();

                if (!res.ok) {
                  throw new Error(
                    `Vercel domain ekleme hatası: ${data?.error?.message || "Bilinmeyen hata"}`
                  );
                }
              }
            }

            return value;
          },
        ],
      },
    },
  ],
};
