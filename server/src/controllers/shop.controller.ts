import { Request, Response } from 'express';
import { ShopSettings } from '../models/ShopSettings.model';
import { Service } from '../models/Service.model';

// Shop Settings
export const getShopSettings = async (req: Request, res: Response) => {
  try {
    let settings = await ShopSettings.findOne();
    if (!settings) {
      // Default creation if missing
      settings = await ShopSettings.create({
        shopName: 'BarberPro',
        address: '123 Main St, City, Country',
        phone: '123-456-7890',
        email: 'info@barberpro.com',
        description: 'Precision. Style. Confidence.',
        openingTime: '09:00',
        closingTime: '18:00',
        slotDuration: 30,
        closedDays: [0], // Sunday
        isOpen: true
      });
    }
    res.status(200).json({ success: true, settings });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateShopSettings = async (req: Request, res: Response) => {
  try {
    let settings = await ShopSettings.findOne();
    if (!settings) {
      settings = new ShopSettings();
    }

    Object.assign(settings, req.body);
    
    if (req.files) {
      const files = req.files as { [fieldname: string]: Express.Multer.File[] };
      if (files['logoUrl']) {
        settings.logoUrl = files['logoUrl'][0].path;
      }
      if (files['coverImageUrl']) {
        settings.coverImageUrl = files['coverImageUrl'][0].path;
      }
    }

    await settings.save();
    res.status(200).json({ success: true, settings });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Services
export const getServices = async (req: Request, res: Response) => {
  try {
    const services = await Service.find({ isActive: true });
    res.status(200).json({ success: true, services });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createService = async (req: Request, res: Response) => {
  try {
    const { name, description, duration, price, isActive } = req.body;
    let imageUrl = '';
    
    if (req.file) {
      imageUrl = (req.file as any).path;
    }

    const service = await Service.create({
      name, description, duration, price, isActive, imageUrl
    });

    res.status(201).json({ success: true, service });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateService = async (req: Request, res: Response) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) return res.status(404).json({ success: false, message: 'Service not found' });

    if (req.file) {
      service.imageUrl = (req.file as any).path;
    }

    Object.assign(service, req.body);
    await service.save();

    res.status(200).json({ success: true, service });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteService = async (req: Request, res: Response) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) return res.status(404).json({ success: false, message: 'Service not found' });

    service.isActive = false;
    await service.save();

    res.status(200).json({ success: true, message: 'Service deleted (soft)' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
