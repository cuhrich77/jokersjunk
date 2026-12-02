// Creates (or finds) the HubSpot contact for a booking and creates a deal for it.
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const token = process.env.HUBSPOT_TOKEN;
  const { contactData, dealData } = req.body;
  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
  const api = (path, method, body) =>
    fetch('https://api.hubapi.com' + path, { method, headers, body: body ? JSON.stringify(body) : undefined });

  try {
    let contactId;
    const contactRes = await api('/crm/v3/objects/contacts', 'POST', { properties: contactData });
    const contact = await contactRes.json();
    contactId = contact.id;

    // Repeat customer: HubSpot rejects a second contact with the same email (409).
    // Reuse the existing one so the new booking still gets its own deal.
    if (!contactId && contactRes.status === 409) {
      const m = String(contact.message || '').match(/Existing ID:\s*(\d+)/i);
      contactId = m ? m[1] : undefined;
      if (!contactId && contactData?.email) {
        const s = await api('/crm/v3/objects/contacts/search', 'POST', {
          filterGroups: [{ filters: [{ propertyName: 'email', operator: 'EQ', value: contactData.email }] }],
          limit: 1,
        });
        contactId = (await s.json()).results?.[0]?.id;
      }
    }

    let dealId;
    if (contactId) {
      const dealRes = await api('/crm/v3/objects/deals', 'POST', {
        properties: dealData,
        associations: [{
          to: { id: contactId },
          types: [{ associationCategory: 'HUBSPOT_DEFINED', associationTypeId: 3 }],
        }],
      });
      dealId = (await dealRes.json()).id;
    }

    return res.status(200).json({ success: true, contactId, dealId });
  } catch (err) {
    console.error('HubSpot error:', err);
    return res.status(500).json({ error: 'Failed' });
  }
}
