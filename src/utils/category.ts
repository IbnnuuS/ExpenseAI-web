import { ExpenseCategory } from '../types/expense';
import { 
  Utensils, 
  Car, 
  ShoppingBag, 
  HeartPulse, 
  Gamepad2, 
  FileText, 
  MoreHorizontal,
  LucideIcon
} from 'lucide-react';

export interface CategoryMeta {
  label: string;
  icon: LucideIcon;
  color: string;
  emoji: string;
}

export const CATEGORY_META: Record<ExpenseCategory, CategoryMeta> = {
  food: {
    label: 'Makanan',
    icon: Utensils,
    color: '#3b82f6',
    emoji: '🍔',
  },
  transport: {
    label: 'Transportasi',
    icon: Car,
    color: '#0ea5e9',
    emoji: '🚗',
  },
  shopping: {
    label: 'Belanja',
    icon: ShoppingBag,
    color: '#7c3aed',
    emoji: '🛍️',
  },
  health: {
    label: 'Kesehatan',
    icon: HeartPulse,
    color: '#10b981',
    emoji: '💊',
  },
  entertainment: {
    label: 'Hiburan',
    icon: Gamepad2,
    color: '#f59e0b',
    emoji: '🎮',
  },
  bills: {
    label: 'Tagihan',
    icon: FileText,
    color: '#ef4444',
    emoji: '📋',
  },
  other: {
    label: 'Lainnya',
    icon: MoreHorizontal,
    color: '#64748b',
    emoji: '📌',
  },
};

export const getCategoryMeta = (category: ExpenseCategory): CategoryMeta => {
  return CATEGORY_META[category] || CATEGORY_META.other;
};

export const ALL_CATEGORIES: ExpenseCategory[] = [
  'food',
  'transport',
  'shopping',
  'health',
  'entertainment',
  'bills',
  'other',
];
