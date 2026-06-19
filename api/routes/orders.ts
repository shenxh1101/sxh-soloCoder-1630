import { Router, type Request, type Response } from 'express'
import multer from 'multer'
import path from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'
import { orderService } from '../services/index.js'
import type { OrderStatus } from '../../shared/types'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const uploadsDir = path.join(__dirname, '../../uploads')
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true })
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir)
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9)
    const ext = path.extname(file.originalname)
    cb(null, `order-${uniqueSuffix}${ext}`)
  },
})

const upload = multer({ storage })

const router = Router()

router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const { status, keyword, page, pageSize } = req.query
    const query = {
      status: status as OrderStatus | undefined,
      keyword: keyword as string | undefined,
      page: page ? parseInt(page as string, 10) : undefined,
      pageSize: pageSize ? parseInt(pageSize as string, 10) : undefined,
    }
    const result = await orderService.getOrders(query)
    res.status(200).json({
      success: true,
      data: result,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get orders',
    })
  }
})

router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10)
    const order = await orderService.getOrderById(id)
    if (!order) {
      res.status(404).json({
        success: false,
        error: 'Order not found',
      })
      return
    }
    res.status(200).json({
      success: true,
      data: order,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get order',
    })
  }
})

router.post('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const order = await orderService.createOrder(req.body)
    res.status(201).json({
      success: true,
      data: order,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to create order',
    })
  }
})

router.put('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10)
    const order = await orderService.updateOrder(id, req.body)
    if (!order) {
      res.status(404).json({
        success: false,
        error: 'Order not found',
      })
      return
    }
    res.status(200).json({
      success: true,
      data: order,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to update order',
    })
  }
})

router.delete('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10)
    const order = await orderService.getOrderById(id)
    if (!order) {
      res.status(404).json({
        success: false,
        error: 'Order not found',
      })
      return
    }
    await orderService.deleteOrder(id)
    res.status(200).json({
      success: true,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to delete order',
    })
  }
})

router.patch('/:id/status', async (req: Request, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10)
    const { status } = req.body
    const order = await orderService.updateOrderStatus(id, status)
    if (!order) {
      res.status(404).json({
        success: false,
        error: 'Order not found',
      })
      return
    }
    res.status(200).json({
      success: true,
      data: order,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to update order status',
    })
  }
})

router.get('/:id/materials', async (req: Request, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10)
    const materials = await orderService.getOrderMaterials(id)
    if (!materials) {
      res.status(404).json({
        success: false,
        error: 'Order not found',
      })
      return
    }
    res.status(200).json({
      success: true,
      data: materials,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get order materials',
    })
  }
})

router.post('/:id/photos', upload.single('photo'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10)
    const order = await orderService.getOrderById(id)
    if (!order) {
      res.status(404).json({
        success: false,
        error: 'Order not found',
      })
      return
    }
    if (!req.file) {
      res.status(400).json({
        success: false,
        error: 'No photo file provided',
      })
      return
    }
    const photoUrl = `/uploads/${req.file.filename}`
    const photo = await orderService.addPhoto(id, photoUrl, req.file.filename)
    res.status(201).json({
      success: true,
      data: photo,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to upload photo',
    })
  }
})

router.delete('/:id/photos/:photoId', async (req: Request, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10)
    const photoId = parseInt(req.params.photoId, 10)
    const order = await orderService.getOrderById(id)
    if (!order) {
      res.status(404).json({
        success: false,
        error: 'Order not found',
      })
      return
    }
    await orderService.deletePhoto(photoId)
    res.status(200).json({
      success: true,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to delete photo',
    })
  }
})

export default router
