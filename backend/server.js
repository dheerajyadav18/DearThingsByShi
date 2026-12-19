const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 3 * 1024 * 1024 } });
const frontendPath = path.join(__dirname, '..', 'frontend');
const dataPath = path.join(__dirname, 'products.json');

app.use(cors({ origin: true }));
app.use(express.json({ limit: '5mb' }));
app.use(express.static(frontendPath));

let Product = null;
const mongoUri = process.env.MONGO_URI;
if (mongoUri) {
  const mongoose = require('mongoose');
  mongoose.connect(mongoUri).then(() => console.log('✅ MongoDB connected')).catch(error => console.error('❌ MongoDB error:', error.message));
  const productSchema = new mongoose.Schema({ name: String, price: Number, description: String, category: String, image: String, badge: String });
  Product = mongoose.models.DearThingProduct || mongoose.model('DearThingProduct', productSchema);
}

function localProducts() {
  if (!fs.existsSync(dataPath)) {
    fs.writeFileSync(dataPath, JSON.stringify([{
      _id: 'paarth-1', name: 'Paarth: Words by Krishna', price: 249,
      category: 'Paarth', description: 'A Geeta jar with 69+ shlok slips across seven moods.',
      image: '/assets/paarth.jpg', badge: 'Bestseller'
    }], null, 2));
  }
  return JSON.parse(fs.readFileSync(dataPath, 'utf8'));
}

async function getProducts() {
  if (Product) {
    let records = await Product.find().sort({ _id: -1 });
    if (!records.length) {
      records = [await Product.create({
        name: 'Paarth: Words by Krishna', price: 249, category: 'Paarth',
        description: 'A Geeta jar with 69+ shlok slips across seven moods.',
        image: '/assets/paarth.jpg', badge: 'Bestseller'
      })];
    }
    return records.map(product => ({ _id: product._id.toString(), name: product.name, price: product.price, description: product.description, category: product.category, image: !product.image || product.image.includes('your_imagekit_id') || product.image.endsWith('/paarth.JPG') ? '/assets/paarth.jpg' : product.image, badge: product.badge }));
  }
  return localProducts();
}

app.get('/api/products', async (req, res) => {
  try { res.json(await getProducts()); } catch (error) { res.status(500).json({ error: error.message }); }
});

app.post('/api/products', upload.single('image'), async (req, res) => {
  try {
    const product = {
      name: String(req.body.name || 'Untitled product'),
      price: Number(req.body.price || 0),
      description: String(req.body.description || ''),
      category: String(req.body.category || 'Magnetic'),
      image: req.file ? `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}` : '/assets/paarth.jpg',
      badge: 'New'
    };

    if (Product) {
      const saved = await Product.create(product);
      return res.status(201).json({ ...product, _id: saved._id.toString() });
    }

    const products = localProducts();
    const saved = { ...product, _id: Date.now().toString() };
    products.unshift(saved);
    fs.writeFileSync(dataPath, JSON.stringify(products, null, 2));
    res.status(201).json(saved);
  } catch (error) { res.status(500).json({ error: error.message }); }
});

app.delete('/api/products/:id', async (req, res) => {
  try {
    if (Product) {
      await Product.findByIdAndDelete(req.params.id);
      return res.json({ success: true });
    }
    const next = localProducts().filter(product => product._id !== req.params.id);
    fs.writeFileSync(dataPath, JSON.stringify(next, null, 2));
    res.json({ success: true });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

app.get('/admin', (req, res) => res.sendFile(path.join(frontendPath, 'admin.html')));
app.use((req, res) => {
  if (req.path.startsWith('/api')) return res.status(404).json({ error: 'Not found' });
  res.sendFile(path.join(frontendPath, 'index.html'));
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Dear Things is running at http://localhost:${port}`));
