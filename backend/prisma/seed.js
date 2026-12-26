const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

const DEMO_PASSWORD = 'demo1234';
const DAY_MS = 24 * 60 * 60 * 1000;

const daysFromNow = (days) => new Date(Date.now() + days * DAY_MS);

async function main() {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  await prisma.trackingUpdate.deleteMany();
  await prisma.shipment.deleteMany();
  await prisma.quote.deleteMany();
  await prisma.shipmentRequest.deleteMany();
  await prisma.user.deleteMany();

  const admin = await prisma.user.create({
    data: {
      email: 'admin@example.com',
      passwordHash,
      role: 'ADMIN',
      name: 'Casey Rivera',
      companyName: 'Freight Quote Platform',
      status: 'ACTIVE',
    },
  });

  const alex = await prisma.user.create({
    data: {
      email: 'alex@example.com',
      passwordHash,
      role: 'SHIPPER',
      name: 'Alex Morgan',
      companyName: 'Blue Harbor Imports',
      status: 'ACTIVE',
    },
  });

  const sam = await prisma.user.create({
    data: {
      email: 'sam@example.com',
      passwordHash,
      role: 'SHIPPER',
      name: 'Sam Taylor',
      companyName: 'Cedar Point Traders',
      status: 'ACTIVE',
    },
  });

  const jordan = await prisma.user.create({
    data: {
      email: 'jordan@example.com',
      passwordHash,
      role: 'FORWARDER',
      name: 'Jordan Lee',
      companyName: 'Summit Freight Lines',
      status: 'ACTIVE',
    },
  });

  const riley = await prisma.user.create({
    data: {
      email: 'riley@example.com',
      passwordHash,
      role: 'FORWARDER',
      name: 'Riley Chen',
      companyName: 'Atlas Ocean Forwarding',
      status: 'ACTIVE',
    },
  });

  await prisma.user.create({
    data: {
      email: 'morgan@example.com',
      passwordHash,
      role: 'FORWARDER',
      name: 'Morgan Patel',
      companyName: 'Harbor Bridge Logistics',
      status: 'PENDING',
    },
  });

  await prisma.shipmentRequest.create({
    data: {
      shipperId: alex.id,
      origin: 'Singapore',
      destination: 'Rotterdam',
      cargoDetails: {
        type: 'Electronics',
        weight: 5000,
        volume: 20,
      },
      preferredDate: daysFromNow(14),
      status: 'OPEN',
    },
  });

  const quotedRequest = await prisma.shipmentRequest.create({
    data: {
      shipperId: sam.id,
      origin: 'Busan',
      destination: 'Los Angeles',
      cargoDetails: {
        type: 'Furniture',
        weight: 8200,
        volume: 42,
      },
      preferredDate: daysFromNow(21),
      status: 'QUOTED',
    },
  });

  await prisma.quote.createMany({
    data: [
      {
        requestId: quotedRequest.id,
        forwarderId: jordan.id,
        price: 4200,
        currency: 'USD',
        transitTime: '18 days',
        validUntil: daysFromNow(7),
        status: 'OPEN',
      },
      {
        requestId: quotedRequest.id,
        forwarderId: riley.id,
        price: 3900,
        currency: 'USD',
        transitTime: '22 days',
        validUntil: daysFromNow(5),
        status: 'OPEN',
      },
    ],
  });

  const tokyoRequest = await prisma.shipmentRequest.create({
    data: {
      shipperId: alex.id,
      origin: 'Tokyo',
      destination: 'Seattle',
      cargoDetails: {
        type: 'Industrial Machinery',
        weight: 3000,
        volume: 12,
      },
      preferredDate: daysFromNow(18),
      status: 'QUOTED',
    },
  });

  await prisma.quote.createMany({
    data: [
      {
        requestId: tokyoRequest.id,
        forwarderId: jordan.id,
        price: 2850,
        currency: 'USD',
        transitTime: '12 days',
        validUntil: daysFromNow(7),
        status: 'OPEN',
      },
      {
        requestId: tokyoRequest.id,
        forwarderId: riley.id,
        price: 2600,
        currency: 'USD',
        transitTime: '15 days',
        validUntil: daysFromNow(7),
        status: 'OPEN',
      },
    ],
  });

  const bookedRequest = await prisma.shipmentRequest.create({
    data: {
      shipperId: alex.id,
      origin: 'Hamburg',
      destination: 'New York',
      cargoDetails: {
        type: 'Auto Parts',
        weight: 12000,
        volume: 55,
      },
      preferredDate: daysFromNow(10),
      status: 'BOOKED',
    },
  });

  const acceptedQuote = await prisma.quote.create({
    data: {
      requestId: bookedRequest.id,
      forwarderId: jordan.id,
      price: 6100,
      currency: 'USD',
      transitTime: '16 days',
      validUntil: daysFromNow(10),
      status: 'ACCEPTED',
    },
  });

  await prisma.quote.create({
    data: {
      requestId: bookedRequest.id,
      forwarderId: riley.id,
      price: 6500,
      currency: 'USD',
      transitTime: '14 days',
      validUntil: daysFromNow(10),
      status: 'DECLINED',
    },
  });

  const shipment = await prisma.shipment.create({
    data: {
      requestId: bookedRequest.id,
      quoteId: acceptedQuote.id,
      shipperId: alex.id,
      forwarderId: jordan.id,
      currentStatus: 'In Transit',
    },
  });

  await prisma.trackingUpdate.createMany({
    data: [
      {
        shipmentId: shipment.id,
        status: 'Shipment Received',
        location: 'Hamburg, Germany',
        notes: 'Cargo received at origin warehouse.',
        timestamp: new Date(Date.now() - 6 * DAY_MS),
      },
      {
        shipmentId: shipment.id,
        status: 'Departed Origin Port',
        location: 'Hamburg, Germany',
        notes: 'Container loaded on vessel.',
        timestamp: new Date(Date.now() - 5 * DAY_MS),
      },
      {
        shipmentId: shipment.id,
        status: 'In Transit',
        location: 'North Atlantic',
        notes: 'Vessel en route to New York.',
        timestamp: new Date(Date.now() - 2 * DAY_MS),
      },
    ],
  });

  console.log('Seed completed.');
  console.log(`Admin:     ${admin.email}`);
  console.log(`Shipper:   ${alex.email}`);
  console.log(`Forwarder: ${jordan.email}`);
  console.log(`Password for all seeded accounts: ${DEMO_PASSWORD}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
