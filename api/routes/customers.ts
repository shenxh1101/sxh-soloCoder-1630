import { Router, type Request, type Response } from 'express'
import { customerService } from '../services/index.js'

const router = Router()

router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const { keyword } = req.query
    const customers = await customerService.getCustomers(keyword as string | undefined)
    res.status(200).json({
      success: true,
      data: customers,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get customers',
    })
  }
})

router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10)
    const customer = await customerService.getCustomerById(id)
    if (!customer) {
      res.status(404).json({
        success: false,
        error: 'Customer not found',
      })
      return
    }
    res.status(200).json({
      success: true,
      data: customer,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get customer',
    })
  }
})

router.post('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const customer = await customerService.createCustomer(req.body)
    res.status(201).json({
      success: true,
      data: customer,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to create customer',
    })
  }
})

router.put('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10)
    const customer = await customerService.updateCustomer(id, req.body)
    if (!customer) {
      res.status(404).json({
        success: false,
        error: 'Customer not found',
      })
      return
    }
    res.status(200).json({
      success: true,
      data: customer,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to update customer',
    })
  }
})

router.delete('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10)
    const result = await customerService.deleteCustomer(id)
    if (!result) {
      res.status(404).json({
        success: false,
        error: 'Customer not found',
      })
      return
    }
    res.status(200).json({
      success: true,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to delete customer',
    })
  }
})

router.get('/:id/orders', async (req: Request, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10)
    const orders = await customerService.getCustomerOrders(id)
    res.status(200).json({
      success: true,
      data: orders,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get customer orders',
    })
  }
})

router.get('/:id/visits', async (req: Request, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10)
    const visits = await customerService.getCustomerVisits(id)
    res.status(200).json({
      success: true,
      data: visits,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get customer visits',
    })
  }
})

router.post('/:id/visits', async (req: Request, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10)
    const visit = await customerService.addVisit(id, req.body)
    res.status(201).json({
      success: true,
      data: visit,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to add visit record',
    })
  }
})

export default router
