const token = process.env.VERCEL_API_TOKEN!;
const projectName = "prj_dl9NN8RxAS8nZlWQgx2DkBHJcU3V";
const edgeConfigId = "ecfg_fmn5arzys6k06dxoweovbykf98sd";
const edgeConfigUrl = `https://api.vercel.com/v1/edge-config/${edgeConfigId}/items`;

const headers = {
  Authorization: `Bearer ${token}`,
  "Content-Type": "application/json",
};

// Nokta karakterlerini alt çizgi ile değiştirir
const encodeDomainKey = (domain: string) => domain.replace(/\./g, "_");

export const addDomain = async (domain: string, tenantSlug: string) => {
  // 1. Add domain to Vercel project
  const res = await fetch(
    `https://api.vercel.com/v10/projects/${projectName}/domains`,
    {
      method: "POST",
      headers,
      body: JSON.stringify({ name: domain }),
    }
  );

  const data = await res.json();

  if (!res.ok) {
    throw new Error(
      `Vercel domain ekleme hatası: ${data?.error?.message || "Bilinmeyen hata"}`
    );
  }

  // 2. Add domain to Edge Config (key encode edilmiş)
  const encodedKey = encodeDomainKey(domain);

  const edgeRes = await fetch(edgeConfigUrl, {
    method: "PATCH",
    headers,
    body: JSON.stringify({
      items: [
        {
          operation: "upsert",
          key: encodedKey,
          value: tenantSlug,
        },
      ],
    }),
  });

  const edgeData = await edgeRes.json();

  if (!edgeRes.ok) {
    throw new Error(
      `Edge Config güncelleme hatası: ${edgeData?.error?.message || "Bilinmeyen hata"}`
    );
  }
};

export const deleteDomain = async (oldDomain: string) => {
  // 1. Remove domain from Vercel project
  const deleteRes = await fetch(
    `https://api.vercel.com/v9/projects/${projectName}/domains/${oldDomain}`,
    {
      method: "DELETE",
      headers,
    }
  );

  const deleteData = await deleteRes.json();

  if (!deleteRes.ok && deleteData?.error?.code !== "not_found") {
    throw new Error(
      `Vercel eski domain silme hatası: ${deleteData?.error?.message || "Bilinmeyen hata"}`
    );
  }

  // 2. Remove domain from Edge Config (encoded key)
  const encodedKey = encodeDomainKey(oldDomain);

  const edgeDeleteRes = await fetch(edgeConfigUrl, {
    method: "PATCH",
    headers,
    body: JSON.stringify({
      items: [
        {
          operation: "delete",
          key: encodedKey,
        },
      ],
    }),
  });

  const edgeDeleteData = await edgeDeleteRes.json();

  if (!edgeDeleteRes.ok && edgeDeleteData?.error?.code !== "not_found") {
    throw new Error(
      `Edge Config silme hatası: ${edgeDeleteData?.error?.message || "Bilinmeyen hata"}`
    );
  }
};
