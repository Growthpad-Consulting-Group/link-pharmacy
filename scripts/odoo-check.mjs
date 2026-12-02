// Checks the Odoo connection in .env.local before you switch the storefront to it.
// Run: npm run odoo:check
process.loadEnvFile?.(".env.local");

const url = process.env.ODOO_URL?.replace(/\/$/, "");
const { ODOO_DB: db, ODOO_USERNAME: username, ODOO_API_KEY: apiKey } = process.env;

const missing = ["ODOO_URL", "ODOO_DB", "ODOO_USERNAME", "ODOO_API_KEY"].filter((k) => !process.env[k]);
if (missing.length) {
  console.error(`Missing in .env.local: ${missing.join(", ")}`);
  process.exit(1);
}

async function rpc(service, method, args) {
  const res = await fetch(`${url}/jsonrpc`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", method: "call", params: { service, method, args }, id: 1 }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} from ${url}/jsonrpc`);
  const json = await res.json();
  if (json.error) throw new Error(json.error.data?.message ?? json.error.message);
  return json.result;
}

try {
  const version = await rpc("common", "version", []);
  console.log(`✓ Reached Odoo ${version.server_version}`);

  const uid = await rpc("common", "authenticate", [db, username, apiKey, {}]);
  if (!uid) throw new Error("Login failed: check ODOO_DB, ODOO_USERNAME and ODOO_API_KEY");
  console.log(`✓ Logged in as ${username} (user id ${uid})`);

  const call = (model, method, args, kwargs = {}) => rpc("object", "execute_kw", [db, uid, apiKey, model, method, args, kwargs]);
  const domain = [["sale_ok", "=", true], ["active", "=", true]];
  const count = await call("product.product", "search_count", [domain]);
  console.log(`✓ ${count} sellable products`);

  const sample = await call("product.product", "search_read", [domain], {
    fields: ["name", "list_price", "free_qty", "categ_id"],
    limit: 5,
  });
  for (const p of sample) console.log(`   - ${p.name}: ${p.list_price}, ${p.free_qty} available, ${p.categ_id?.[1] ?? "no category"}`);

  const [company] = await call("res.company", "search_read", [[]], { fields: ["currency_id"], limit: 1 });
  const odooCurrency = company?.currency_id?.[1];
  const envCurrency = process.env.ODOO_CURRENCY ?? "USD";
  if (odooCurrency && odooCurrency !== envCurrency) {
    console.warn(`! Odoo company currency is ${odooCurrency} but ODOO_CURRENCY is ${envCurrency}`);
  }

  for (const model of ["res.partner", "sale.order"]) {
    const ok = await call(model, "check_access_rights", ["create"], { raise_exception: false });
    console.log(`${ok ? "✓" : "✗"} Can create ${model}`);
  }

  console.log(process.env.ODOO_ENABLED === "true" ? "\nODOO_ENABLED=true: the storefront will use Odoo." : "\nAll good. Set ODOO_ENABLED=true in .env.local and restart the dev server.");
} catch (error) {
  console.error(`✗ ${error.message}`);
  if (/free_qty/.test(error.message)) console.error("  The Inventory (stock) app must be installed in Odoo.");
  process.exit(1);
}
