# AI Marketing Automation — Daily Instagram Publishing

This module autonomously selects one water purifier product every day from the catalog, generates a conversion-optimized marketing caption and hashtags using AI (Gemini / Groq), formats and uploads promotional visual assets to Cloudinary CDN, publishes the post to an Instagram Business account via Meta Graph API, and records the results in the primary MySQL database.

---

## Architecture Workflow

```mermaid
flowchart LR
    Cron["Daily Cron / Scheduler (10:00 AM)"]
    SelectProd["GET /api/admin/marketing/next-product"]
    AICopy["AI Copywriting (Gemini / Groq)"]
    AIImage["Graphic & Cloudinary Upload"]
    MetaContainer["Meta Graph API: Create Container"]
    MetaPublish["Meta Graph API: Publish Media"]
    SaveDB["POST /api/admin/marketing/record-published"]

    Cron --> SelectProd
    SelectProd --> AICopy
    AICopy --> AIImage
    AIImage --> MetaContainer
    MetaContainer --> MetaPublish
    MetaPublish --> SaveDB
```

---

## 1. Meta Graph API (Instagram Business) Setup

To publish to Instagram via the API, Meta requires an **Instagram Professional (Business or Creator) Account** connected to a **Facebook Page**.

1. Go to [Meta for Developers](https://developers.facebook.com/) and create a Business App.
2. Add the **Instagram Graph API** product to your app.
3. In Graph API Explorer:
   - Request permissions: `instagram_basic`, `instagram_content_publish`, `pages_show_list`, `pages_read_engagement`.
   - Generate a User Access Token and exchange it for a **Never-Expiring Long-Lived Page Access Token**.
4. Retrieve your **Instagram Business Account ID**:
   ```http
   GET https://graph.facebook.com/v19.0/me/accounts?access_token={PAGE_ACCESS_TOKEN}
   GET https://graph.facebook.com/v19.0/{PAGE_ID}?fields=instagram_business_account&access_token={PAGE_ACCESS_TOKEN}
   ```
5. Add the values to `backend/.env`:
   ```env
   META_ACCESS_TOKEN=EAAG...
   INSTAGRAM_ACCOUNT_ID=17841400000000000
   ```

*Note: In development and test environments where Meta or AI tokens are absent, the system runs safely in mock simulation mode without fatal errors.*

---

## 2. Using the n8n Workflow

1. Open your n8n workspace (self-hosted or n8n Cloud).
2. Click **Add Workflow** -> **Import from File**.
3. Select `automation/n8n-workflow.json`.
4. Configure the environment variables or node credentials:
   - `BACKEND_API_URL`: `http://localhost:5000` (or your deployed backend URL).
   - `META_ACCESS_TOKEN`: Your Meta Graph API token.
   - `INSTAGRAM_ACCOUNT_ID`: Your Instagram Business Account ID.
5. Activate the workflow. It will automatically trigger every day at 10:00 AM.

---

## 3. Direct Execution via Node.js Script / Cron

If you prefer running without n8n, a standalone runner is provided:

```bash
# Test run immediately
node automation/scripts/run-daily-post.js

# Or schedule via crontab on Linux/macOS
0 10 * * * /usr/bin/node /path/to/automation/scripts/run-daily-post.js >> /var/log/aquapure-marketing.log 2>&1
```

---

## 4. Admin Web Dashboard Integration

Admins can also trigger this automation directly from the web interface at `/marketing`:
* View historical promotional posts with live previews, product SKUs, captions, and published timestamps.
* One-click **"Run Daily Automation Now"** button for immediate on-demand execution.
