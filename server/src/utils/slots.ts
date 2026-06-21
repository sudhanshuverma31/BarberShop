import { Appointment } from '../models/Appointment.model';
import { startOfDay, endOfDay, parse, addMinutes, isBefore, format } from 'date-fns';

export const generateTimeSlots = (
  openingTime: string,
  closingTime: string,
  slotDuration: number,
  breakStart?: string,
  breakEnd?: string
): string[] => {
  const slots: string[] = [];
  const referenceDate = new Date();
  
  const start = parse(openingTime, 'HH:mm', referenceDate);
  const end = parse(closingTime, 'HH:mm', referenceDate);
  
  let current = start;
  
  while (isBefore(current, end)) {
    const slotStr = format(current, 'HH:mm');
    
    // Check if within break
    let isBreak = false;
    if (breakStart && breakEnd) {
      const bStart = parse(breakStart, 'HH:mm', referenceDate);
      const bEnd = parse(breakEnd, 'HH:mm', referenceDate);
      if (current >= bStart && current < bEnd) {
        isBreak = true;
      }
    }

    if (!isBreak) {
      slots.push(slotStr);
    }
    current = addMinutes(current, slotDuration);
  }
  
  return slots;
};

export const isSlotAvailable = async (date: Date, timeSlot: string): Promise<boolean> => {
  const start = startOfDay(date);
  const end = endOfDay(date);
  
  const existingAppointment = await Appointment.findOne({
    date: { $gte: start, $lte: end },
    timeSlot,
    status: { $in: ['pending', 'confirmed'] },
  });

  return !existingAppointment;
};
