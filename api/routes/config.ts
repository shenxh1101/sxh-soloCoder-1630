import { Router, type Request, type Response } from 'express'
import { configService } from '../services/index.js'

const router = Router()

router.get('/colors', async (req: Request, res: Response): Promise<void> => {
  try {
    const colors = await configService.getColors()
    res.status(200).json({
      success: true,
      data: colors,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get colors',
    })
  }
})

router.post('/colors', async (req: Request, res: Response): Promise<void> => {
  try {
    const color = await configService.createColor(req.body)
    res.status(201).json({
      success: true,
      data: color,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to create color',
    })
  }
})

router.put('/colors/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10)
    const color = await configService.updateColor(id, req.body)
    if (!color) {
      res.status(404).json({
        success: false,
        error: 'Color not found',
      })
      return
    }
    res.status(200).json({
      success: true,
      data: color,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to update color',
    })
  }
})

router.delete('/colors/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10)
    const color = await configService.getColorById(id)
    if (!color) {
      res.status(404).json({
        success: false,
        error: 'Color not found',
      })
      return
    }
    await configService.deleteColor(id)
    res.status(200).json({
      success: true,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to delete color',
    })
  }
})

router.get('/glasses', async (req: Request, res: Response): Promise<void> => {
  try {
    const glasses = await configService.getGlasses()
    res.status(200).json({
      success: true,
      data: glasses,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get glasses',
    })
  }
})

router.post('/glasses', async (req: Request, res: Response): Promise<void> => {
  try {
    const glass = await configService.createGlass(req.body)
    res.status(201).json({
      success: true,
      data: glass,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to create glass',
    })
  }
})

router.put('/glasses/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10)
    const glass = await configService.updateGlass(id, req.body)
    if (!glass) {
      res.status(404).json({
        success: false,
        error: 'Glass not found',
      })
      return
    }
    res.status(200).json({
      success: true,
      data: glass,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to update glass',
    })
  }
})

router.delete('/glasses/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10)
    const glass = await configService.getGlassById(id)
    if (!glass) {
      res.status(404).json({
        success: false,
        error: 'Glass not found',
      })
      return
    }
    await configService.deleteGlass(id)
    res.status(200).json({
      success: true,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to delete glass',
    })
  }
})

router.get('/hardwares', async (req: Request, res: Response): Promise<void> => {
  try {
    const hardwares = await configService.getHardwares()
    res.status(200).json({
      success: true,
      data: hardwares,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get hardwares',
    })
  }
})

router.post('/hardwares', async (req: Request, res: Response): Promise<void> => {
  try {
    const hardware = await configService.createHardware(req.body)
    res.status(201).json({
      success: true,
      data: hardware,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to create hardware',
    })
  }
})

router.put('/hardwares/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10)
    const hardware = await configService.updateHardware(id, req.body)
    if (!hardware) {
      res.status(404).json({
        success: false,
        error: 'Hardware not found',
      })
      return
    }
    res.status(200).json({
      success: true,
      data: hardware,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to update hardware',
    })
  }
})

router.delete('/hardwares/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10)
    const hardware = await configService.getHardwareById(id)
    if (!hardware) {
      res.status(404).json({
        success: false,
        error: 'Hardware not found',
      })
      return
    }
    await configService.deleteHardware(id)
    res.status(200).json({
      success: true,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to delete hardware',
    })
  }
})

router.get('/factories', async (req: Request, res: Response): Promise<void> => {
  try {
    const factories = await configService.getFactories()
    res.status(200).json({
      success: true,
      data: factories,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get factories',
    })
  }
})

router.post('/factories', async (req: Request, res: Response): Promise<void> => {
  try {
    const factory = await configService.createFactory(req.body)
    res.status(201).json({
      success: true,
      data: factory,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to create factory',
    })
  }
})

router.put('/factories/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10)
    const factory = await configService.updateFactory(id, req.body)
    if (!factory) {
      res.status(404).json({
        success: false,
        error: 'Factory not found',
      })
      return
    }
    res.status(200).json({
      success: true,
      data: factory,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to update factory',
    })
  }
})

router.delete('/factories/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10)
    const factory = await configService.getFactoryById(id)
    if (!factory) {
      res.status(404).json({
        success: false,
        error: 'Factory not found',
      })
      return
    }
    await configService.deleteFactory(id)
    res.status(200).json({
      success: true,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to delete factory',
    })
  }
})

export default router
