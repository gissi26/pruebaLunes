import { Request, Response, NextFunction } from 'express';
import * as fs from 'fs';
import * as path from 'path';

interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  stock: number;
}

interface ProductsResponse {
  success: boolean;
  data?: Product[];
  error?: string;
  message?: string;
}

/**
 * Lee el archivo products.json y retorna los productos
 */
const readProductsFile = (): Promise<Product[]> => {
  return new Promise((resolve, reject) => {
    const filePath = path.join(__dirname, '../data/products.json');
    
    fs.readFile(filePath, 'utf-8', (err, data) => {
      if (err) {
        reject(err);
        return;
      }
      
      try {
        const products = JSON.parse(data) as Product[];
        resolve(products);
      } catch (parseError) {
        reject(new Error('Error al parsear el archivo products.json'));
      }
    });
  });
};

/**
 * GET /api/products
 * Retorna todos los productos o filtra por categoría
 * Query params:
 *   - category: string (opcional) - filtra productos por categoría
 */
export const getProducts = async (
  req: Request,
  res: Response<ProductsResponse>,
  next: NextFunction
): Promise<void> => {
  try {
    const { category } = req.query;

    // Leer productos del archivo
    const products = await readProductsFile();

    // Filtrar por categoría si se proporciona
    let filteredProducts = products;
    
    if (category && typeof category === 'string') {
      const categoryLower = category.toLowerCase();
      filteredProducts = products.filter(
        (product) => product.category.toLowerCase() === categoryLower
      );
    }

    // Respuesta exitosa
    res.status(200).json({
      success: true,
      data: filteredProducts,
      message: category 
        ? `Se encontraron ${filteredProducts.length} productos en la categoría '${category}'`
        : `Total de productos: ${filteredProducts.length}`
    });

  } catch (error) {
    // Manejo de errores
    if (error instanceof Error) {
      if (error.code === 'ENOENT') {
        res.status(404).json({
          success: false,
          error: 'Archivo de productos no encontrado'
        });
        return;
      }
      
      res.status(500).json({
        success: false,
        error: `Error del servidor: ${error.message}`
      });
      return;
    }

    res.status(500).json({
      success: false,
      error: 'Error desconocido al procesar la solicitud'
    });
  }
};

/**
 * GET /api/products/:id
 * Retorna un producto específico por ID
 */
export const getProductById = async (
  req: Request,
  res: Response<ProductsResponse>,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const productId = parseInt(id, 10);

    if (isNaN(productId)) {
      res.status(400).json({
        success: false,
        error: 'ID de producto inválido'
      });
      return;
    }

    const products = await readProductsFile();
    const product = products.find((p) => p.id === productId);

    if (!product) {
      res.status(404).json({
        success: false,
        error: `Producto con ID ${productId} no encontrado`
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: [product]
    });

  } catch (error) {
    if (error instanceof Error) {
      if (error.code === 'ENOENT') {
        res.status(404).json({
          success: false,
          error: 'Archivo de productos no encontrado'
        });
        return;
      }
      
      res.status(500).json({
        success: false,
        error: `Error del servidor: ${error.message}`
      });
      return;
    }

    res.status(500).json({
      success: false,
      error: 'Error desconocido al procesar la solicitud'
    });
  }
};