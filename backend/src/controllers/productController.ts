import { Request, Response } from 'express';

// Datos de ejemplo para productos
let products = [
  { id: 1, name: 'Laptop HP', price: 15000, stock: 10, category: 'Electrónica' },
  { id: 2, name: 'Mouse Inalámbrico', price: 350, stock: 50, category: 'Accesorios' },
  { id: 3, name: 'Teclado Mecánico', price: 1200, stock: 25, category: 'Accesorios' },
  { id: 4, name: 'Monitor 24"', price: 4500, stock: 8, category: 'Electrónica' },
  { id: 5, name: 'Webcam HD', price: 800, stock: 15, category: 'Electrónica' },
];

let nextId = 6;

// GET /api/products
export const getAllProducts = (_req: Request, res: Response): void => {
  res.json({
    success: true,
    data: products,
    total: products.length
  });
};

// GET /api/products/:id
export const getProductById = (req: Request, res: Response): void => {
  const id = parseInt(req.params.id);
  const product = products.find(p => p.id === id);

  if (!product) {
    res.status(404).json({
      success: false,
      error: 'Producto no encontrado'
    });
    return;
  }

  res.json({
    success: true,
    data: product
  });
};

// POST /api/products
export const createProduct = (req: Request, res: Response): void => {
  const { name, price, stock, category } = req.body;

  if (!name || price === undefined || stock === undefined || !category) {
    res.status(400).json({
      success: false,
      error: 'Faltan campos requeridos: name, price, stock, category'
    });
    return;
  }

  const newProduct = {
    id: nextId++,
    name,
    price,
    stock,
    category
  };

  products.push(newProduct);

  res.status(201).json({
    success: true,
    message: 'Producto creado exitosamente',
    data: newProduct
  });
};

// PUT /api/products/:id
export const updateProduct = (req: Request, res: Response): void => {
  const id = parseInt(req.params.id);
  const index = products.findIndex(p => p.id === id);

  if (index === -1) {
    res.status(404).json({
      success: false,
      error: 'Producto no encontrado'
    });
    return;
  }

  const { name, price, stock, category } = req.body;

  products[index] = {
    ...products[index],
    name: name || products[index].name,
    price: price !== undefined ? price : products[index].price,
    stock: stock !== undefined ? stock : products[index].stock,
    category: category || products[index].category
  };

  res.json({
    success: true,
    message: 'Producto actualizado exitosamente',
    data: products[index]
  });
};

// DELETE /api/products/:id
export const deleteProduct = (req: Request, res: Response): void => {
  const id = parseInt(req.params.id);
  const index = products.findIndex(p => p.id === id);

  if (index === -1) {
    res.status(404).json({
      success: false,
      error: 'Producto no encontrado'
    });
    return;
  }

  const deletedProduct = products.splice(index, 1)[0];

  res.json({
    success: true,
    message: 'Producto eliminado exitosamente',
    data: deletedProduct
  });
};