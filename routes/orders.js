const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { auth, adminOnly } = require('../middleware/auth');

router.get('/', auth, async (req, res) => {
  try {
    const [orders] = await db.query(
      'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );

    for (let order of orders) {
      const [items] = await db.query(
        `SELECT order_items.*, products.name, products.image_url 
         FROM order_items 
         JOIN products ON order_items.product_id = products.id 
         WHERE order_items.order_id = ?`,
        [order.id]
      );
      order.items = items;
    }
    res.json(orders);
  } 
  catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/all', auth, adminOnly, async (req, res) => {
  try {
    const [orders] = await db.query(
      `SELECT orders.*, users.name as customer_name, users.email 
       FROM orders 
       JOIN users ON orders.user_id = users.id 
       ORDER BY orders.created_at DESC`
    );
    res.json(orders);
  } 
  catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', auth, async (req, res) => {
  try {
    const [cartItems] = await db.query(
      `SELECT cart.*, products.price, products.stock, products.name 
       FROM cart 
       JOIN products ON cart.product_id = products.id 
       WHERE cart.user_id = ?`,
      [req.user.id]
    );
    if (cartItems.length === 0) {
      return res.status(400).json({ message: 'Your cart is empty.' });
    }

    const total = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const [order] = await db.query(
      'INSERT INTO orders (user_id, total_amount) VALUES (?, ?)',
      [req.user.id, total]
    );

    for (let item of cartItems) {
      await db.query(
        'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)',
        [order.insertId, item.product_id, item.quantity, item.price]
      );

      await db.query(
        'UPDATE products SET stock = stock - ? WHERE id = ?',
        [item.quantity, item.product_id]
      );
    }

    await db.query('DELETE FROM cart WHERE user_id = ?', [req.user.id]);

    res.status(201).json({ message: 'Order placed successfully!', orderId: order.insertId });
  } 
  catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.patch('/:id/status', auth, adminOnly, async (req, res) => {
  const { status } = req.body;
  try {
    await db.query('UPDATE orders SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ message: 'Order status updated!' });
  }
  catch (err) {
    res.status(500).json({ message: err.message });
  }
});
module.exports = router;