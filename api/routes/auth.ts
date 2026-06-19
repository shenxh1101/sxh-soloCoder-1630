import { Router, type Request, type Response } from 'express'

const router = Router()

router.post('/login', async (req: Request, res: Response): Promise<void> => {
  try {
    res.status(200).json({
      success: true,
      data: {
        token: 'demo-token',
        user: {
          id: 1,
          username: 'admin',
        },
      },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Login failed',
    })
  }
})

router.post('/logout', async (req: Request, res: Response): Promise<void> => {
  try {
    res.status(200).json({
      success: true,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Logout failed',
    })
  }
})

export default router
