import { isSuperAdmin } from "@/lib/access";
import { addDomain, deleteDomain } from "@/vercel/domain/utils";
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
            const oldDomain = previousValue || originalDoc?.customDomain;
            const tenantSlug = originalDoc?.slug;
            // Eğer domain değişmişse
            if (value !== oldDomain) {
              // 1. Yeni domain varsa ekle
              if (value) {
                await addDomain(value, tenantSlug);
              }

              // 2. Eski domain varsa sil
              if (oldDomain) {
                await deleteDomain(oldDomain);
              }
            }

            return value;
          },
        ],
      },
    },
  ],
};
