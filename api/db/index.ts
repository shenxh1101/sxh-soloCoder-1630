import fs from 'fs';
import path from 'path';
import type {
  Customer,
  Order,
  OrderItem,
  OrderPhoto,
  StatusHistory,
  VisitRecord,
  Color,
  Glass,
  Hardware,
  Factory,
  OrderStatus,
} from '../../shared/types.js';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

interface Database {
  customers: Customer[];
  orders: Order[];
  orderItems: OrderItem[];
  orderPhotos: OrderPhoto[];
  statusHistory: StatusHistory[];
  visits: VisitRecord[];
  colors: Color[];
  glasses: Glass[];
  hardwares: Hardware[];
  factories: Factory[];
}

let db: Database;
let nextIds: { [key: string]: number } = {};

function initDatabase() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (fs.existsSync(DB_FILE)) {
    const content = fs.readFileSync(DB_FILE, 'utf-8');
    db = JSON.parse(content);
    migrateData();
    initNextIds();
  } else {
    db = {
      customers: [],
      orders: [],
      orderItems: [],
      orderPhotos: [],
      statusHistory: [],
      visits: [],
      colors: [],
      glasses: [],
      hardwares: [],
      factories: [],
    };
    seedData();
    saveDatabase();
  }
}

function migrateData() {
  let migrated = false;
  
  for (const photo of db.orderPhotos) {
    if (photo.file_path && !photo.file_path.startsWith('/uploads/')) {
      photo.file_path = `/uploads/${photo.file_name}`;
      migrated = true;
    }
  }
  
  if (migrated) {
    saveDatabase();
  }
}

function initNextIds() {
  nextIds = {
    customers: db.customers.length > 0 ? Math.max(...db.customers.map(c => c.id)) + 1 : 1,
    orders: db.orders.length > 0 ? Math.max(...db.orders.map(o => o.id)) + 1 : 1,
    orderItems: db.orderItems.length > 0 ? Math.max(...db.orderItems.map(i => i.id)) + 1 : 1,
    orderPhotos: db.orderPhotos.length > 0 ? Math.max(...db.orderPhotos.map(p => p.id)) + 1 : 1,
    statusHistory: db.statusHistory.length > 0 ? Math.max(...db.statusHistory.map(s => s.id)) + 1 : 1,
    visits: db.visits.length > 0 ? Math.max(...db.visits.map(v => v.id)) + 1 : 1,
    colors: db.colors.length > 0 ? Math.max(...db.colors.map(c => c.id)) + 1 : 1,
    glasses: db.glasses.length > 0 ? Math.max(...db.glasses.map(g => g.id)) + 1 : 1,
    hardwares: db.hardwares.length > 0 ? Math.max(...db.hardwares.map(h => h.id)) + 1 : 1,
    factories: db.factories.length > 0 ? Math.max(...db.factories.map(f => f.id)) + 1 : 1,
  };
}

function saveDatabase() {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
}

function getNextId(table: keyof Database): number {
  const id = nextIds[table] || 1;
  nextIds[table] = id + 1;
  return id;
}

function now(): string {
  return new Date().toISOString();
}

function seedData() {
  const colorsData: Omit<Color, 'id'>[] = [
    { name: '灰色', color_code: '#6b7280', sort_order: 1 },
    { name: '白色', color_code: '#f5f5f5', sort_order: 2 },
    { name: '咖啡色', color_code: '#92400e', sort_order: 3 },
    { name: '黑色', color_code: '#1f2937', sort_order: 4 },
    { name: '香槟色', color_code: '#d4a574', sort_order: 5 },
  ];
  db.colors = colorsData.map((c, i) => ({ ...c, id: i + 1 }));

  const glassesData: Omit<Glass, 'id'>[] = [
    { name: '单层钢化', sort_order: 1 },
    { name: '双层中空', sort_order: 2 },
    { name: '三层中空', sort_order: 3 },
    { name: '夹胶玻璃', sort_order: 4 },
  ];
  db.glasses = glassesData.map((g, i) => ({ ...g, id: i + 1 }));

  const hardwaresData: Omit<Hardware, 'id'>[] = [
    { name: '坚朗', sort_order: 1 },
    { name: '合和', sort_order: 2 },
    { name: '国强', sort_order: 3 },
    { name: '立兴', sort_order: 4 },
  ];
  db.hardwares = hardwaresData.map((h, i) => ({ ...h, id: i + 1 }));

  const factoriesData: Omit<Factory, 'id'>[] = [
    { name: '鑫盛门窗厂', contact: '张经理', phone: '13800138001', sort_order: 1 },
    { name: '恒达铝材厂', contact: '李厂长', phone: '13800138002', sort_order: 2 },
  ];
  db.factories = factoriesData.map((f, i) => ({ ...f, id: i + 1 }));

  const customersData: Omit<Customer, 'id' | 'created_at' | 'updated_at'>[] = [
    { name: '张伟', phone: '13900139001', address: '阳光花园3栋2单元501室', remark: '老客户，人很好' },
    { name: '李娜', phone: '13900139002', address: '绿城小区8栋1单元1203室', remark: '对质量要求高' },
    { name: '王强', phone: '13900139003', address: '锦绣家园5栋3单元802室', remark: '朋友介绍的' },
    { name: '刘芳', phone: '13900139004', address: '幸福里小区10栋2单元601室', remark: '全款客户' },
  ];
  const today = new Date();
  db.customers = customersData.map((c, i) => ({
    ...c,
    id: i + 1,
    created_at: new Date(today.getTime() - (30 - i) * 86400000).toISOString(),
    updated_at: new Date(today.getTime() - (30 - i) * 86400000).toISOString(),
  }));

  const orderData = [
    {
      customerId: 1,
      colorId: 1,
      glassId: 2,
      hardwareId: 1,
      factoryId: 1,
      status: 'completed' as OrderStatus,
      price: 12800,
      daysAgo: 25,
      installDaysAgo: 5,
      items: [
        { name: '客厅落地窗', width: 2.4, height: 2.1, quantity: 1, remark: '外开' },
        { name: '主卧窗户', width: 1.8, height: 1.5, quantity: 1, remark: '推拉' },
        { name: '次卧窗户', width: 1.5, height: 1.5, quantity: 1, remark: '推拉' },
      ],
    },
    {
      customerId: 2,
      colorId: 2,
      glassId: 2,
      hardwareId: 2,
      factoryId: 1,
      status: 'shipped' as OrderStatus,
      price: 15600,
      daysAgo: 18,
      installDaysAgo: null,
      items: [
        { name: '阳台推拉门', width: 3.6, height: 2.4, quantity: 1, remark: '四扇推拉' },
        { name: '厨房窗户', width: 1.2, height: 1.5, quantity: 1, remark: '外开' },
        { name: '卫生间窗户', width: 0.6, height: 0.8, quantity: 2, remark: '磨砂玻璃' },
      ],
    },
    {
      customerId: 3,
      colorId: 3,
      glassId: 3,
      hardwareId: 1,
      factoryId: 2,
      status: 'producing' as OrderStatus,
      price: 22000,
      daysAgo: 10,
      installDaysAgo: null,
      items: [
        { name: '客厅大窗', width: 4.2, height: 2.2, quantity: 1, remark: '落地窗' },
        { name: '主卧飘窗', width: 2.0, height: 1.8, quantity: 1, remark: '内开内倒' },
        { name: '次卧窗户', width: 1.6, height: 1.5, quantity: 2, remark: '推拉' },
      ],
    },
    {
      customerId: 4,
      colorId: 1,
      glassId: 2,
      hardwareId: 3,
      factoryId: 1,
      status: 'pending_install' as OrderStatus,
      price: 9800,
      daysAgo: 14,
      installDaysAgo: null,
      items: [
        { name: '卧室窗户', width: 1.5, height: 1.5, quantity: 3, remark: '外开' },
        { name: '厨房窗户', width: 1.0, height: 1.2, quantity: 1, remark: '推拉' },
      ],
    },
    {
      customerId: 1,
      colorId: 5,
      glassId: 1,
      hardwareId: 4,
      factoryId: 2,
      status: 'ordered' as OrderStatus,
      price: 6500,
      daysAgo: 3,
      installDaysAgo: null,
      items: [
        { name: '卫生间窗户', width: 0.8, height: 1.0, quantity: 2, remark: '磨砂' },
        { name: '阳台窗户', width: 2.0, height: 1.5, quantity: 1, remark: '推拉' },
      ],
    },
    {
      customerId: 2,
      colorId: 4,
      glassId: 2,
      hardwareId: 1,
      factoryId: 1,
      status: 'completed' as OrderStatus,
      price: 18500,
      daysAgo: 40,
      installDaysAgo: 30,
      items: [
        { name: '全屋门窗', width: 3.0, height: 2.0, quantity: 4, remark: '套装' },
      ],
    },
  ];

  const statuses: OrderStatus[] = ['ordered', 'producing', 'shipped', 'pending_install', 'completed'];

  orderData.forEach((data, idx) => {
    const orderId = idx + 1;
    const orderDate = new Date(today.getTime() - data.daysAgo * 86400000);
    const installDate = data.installDaysAgo
      ? new Date(today.getTime() - data.installDaysAgo * 86400000).toISOString().split('T')[0]
      : null;

    const orderNo = `DW${orderDate.getFullYear()}${String(orderDate.getMonth() + 1).padStart(2, '0')}${String(idx + 1).padStart(3, '0')}`;

    db.orders.push({
      id: orderId,
      order_no: orderNo,
      customer_id: data.customerId,
      color_id: data.colorId,
      glass_id: data.glassId,
      hardware_id: data.hardwareId,
      factory_id: data.factoryId,
      status: data.status,
      total_price: data.price,
      order_date: orderDate.toISOString().split('T')[0],
      install_date: installDate,
      remark: '',
      created_at: orderDate.toISOString(),
      updated_at: orderDate.toISOString(),
    });

    data.items.forEach((item, itemIdx) => {
      db.orderItems.push({
        id: db.orderItems.length + 1,
        order_id: orderId,
        name: item.name,
        width: item.width,
        height: item.height,
        quantity: item.quantity,
        remark: item.remark,
      });
    });

    const statusIdx = statuses.indexOf(data.status);
    for (let i = 0; i <= statusIdx; i++) {
      const daysOffset = Math.floor((data.daysAgo * (statusIdx - i)) / (statusIdx + 1));
      const historyDate = new Date(today.getTime() - daysOffset * 86400000);
      db.statusHistory.push({
        id: db.statusHistory.length + 1,
        order_id: orderId,
        status: statuses[i],
        created_at: historyDate.toISOString(),
      });
    }
  });

  const visitsData = [
    { customerId: 1, content: '第一次上门量尺，客户喜欢灰色，双层中空玻璃', daysAgo: 26 },
    { customerId: 1, content: '安装完成回访，客户很满意', daysAgo: 4 },
    { customerId: 2, content: '电话沟通方案，确定白色型材', daysAgo: 19 },
    { customerId: 3, content: '客户到店看样，选定咖啡色', daysAgo: 11 },
  ];
  db.visits = visitsData.map((v, i) => ({
    id: i + 1,
    customer_id: v.customerId,
    content: v.content,
    visit_date: new Date(today.getTime() - v.daysAgo * 86400000).toISOString().split('T')[0],
    created_at: new Date(today.getTime() - v.daysAgo * 86400000).toISOString(),
  }));

  initNextIds();
}

export { initDatabase, saveDatabase, getNextId, now, db };
