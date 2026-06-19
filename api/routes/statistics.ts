import { Router, type Request, type Response } from 'express'
import { statisticsService } from '../services/index.js'

const router = Router()

router.get('/overview', async (req: Request, res: Response): Promise<void> => {
  try {
    const overview = await statisticsService.getOverview()
    res.status(200).json({
      success: true,
      data: overview,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get overview statistics',
    })
  }
})

router.get('/monthly', async (req: Request, res: Response): Promise<void> => {
  try {
    const { months } = req.query
    const monthsNum = months ? parseInt(months as string, 10) : undefined
    const monthlyStats = await statisticsService.getMonthlyStats(monthsNum)
    res.status(200).json({
      success: true,
      data: monthlyStats,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get monthly statistics',
    })
  }
})

router.get('/colors', async (req: Request, res: Response): Promise<void> => {
  try {
    const colorStats = await statisticsService.getColorStats()
    res.status(200).json({
      success: true,
      data: colorStats,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get color statistics',
    })
  }
})

router.get('/factories', async (req: Request, res: Response): Promise<void> => {
  try {
    const factoryStats = await statisticsService.getFactoryStats()
    res.status(200).json({
      success: true,
      data: factoryStats,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get factory statistics',
    })
  }
})

router.get('/follow-up', async (req: Request, res: Response): Promise<void> => {
  try {
    const days = req.query.days ? parseInt(req.query.days as string, 10) : undefined;
    const data = await statisticsService.getFollowUpCustomers(days);
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get follow-up customers',
    });
  }
});

export default router
