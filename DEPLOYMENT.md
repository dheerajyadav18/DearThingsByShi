# Deploy Dear Things Free

## 1. Database — MongoDB Atlas

1. Create a free account at https://www.mongodb.com/atlas
2. Create a free shared cluster
3. Create a database user with username and password
4. In **Network Access**, allow `0.0.0.0/0`
5. In **Database > Connect**, choose **Drivers** and copy the connection URI
6. Replace `<username>`, `<password>`, and `<cluster>` values

Example:

`mongodb+srv://USERNAME:PASSWORD@CLUSTER.mongodb.net/dear_things`

## 2. Backend — Render

1. Push the project to GitHub
2. Open https://render.com and create a **Web Service**
3. Connect the GitHub repository
4. Set:
   - Root Directory: `backend`
   - Runtime: `Node`
   - Build Command: `npm install`
   - Start Command: `npm start`
5. Add environment variable:
   - `MONGO_URI` = your MongoDB Atlas connection URI
6. Deploy
7. Copy the Render URL, for example:

`https://dear-things-api.onrender.com`

Test:

`https://YOUR-RENDER-URL.onrender.com/api/products`

## 3. Frontend — Netlify

1. Open https://app.netlify.com
2. Add a new project from GitHub
3. Set:
   - Base directory: leave empty
   - Build command: leave empty
   - Publish directory: `frontend`
4. Deploy

Then edit `frontend/config.js`:

```js
window.DEAR_THINGS_API_URL = 'https://YOUR-RENDER-URL.onrender.com';
```

Commit and deploy again.

Your links will be:

- Website: your Netlify URL
- Dashboard: `https://YOUR-SITE.netlify.app/admin.html`

## 4. Custom domain (optional)

In Netlify, open **Domain management** and add the Dear Things domain. Update DNS records using the values shown by Netlify.

## 5. First launch checklist

- Confirm `/api/products` returns one Paarth product
- Open `/admin.html`
- Add or delete a product
- Refresh the website and confirm the dashboard change appears
- Test Instagram links on mobile
- Test dark/light mode
- Verify email and WhatsApp contact links
