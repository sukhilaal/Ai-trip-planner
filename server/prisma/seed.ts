import "dotenv/config";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Trip AI database...");

  // 1. Seed Coin Packages (idempotent)
  const coinPackages = [
    {
      name: "Starter Pack",
      description: "Great for planning a weekend getaway or two short trips.",
      coins: 200,
      priceInINR: 99,
      badge: "Starter",
      isPopular: false,
      sortOrder: 1,
    },
    {
      name: "Explorer Pack",
      description: "Our most popular pack — generate up to 10 complete AI trips.",
      coins: 500,
      priceInINR: 199,
      badge: "Most Popular",
      isPopular: true,
      sortOrder: 2,
    },
    {
      name: "Voyager Pack",
      description: "For frequent travelers and family vacation planners (25 trips).",
      coins: 1250,
      priceInINR: 449,
      badge: "Best Value",
      isPopular: false,
      sortOrder: 3,
    },
  ];

  for (const pkg of coinPackages) {
    const existing = await prisma.coinPackage.findFirst({
      where: { name: pkg.name },
    });
    if (!existing) {
      await prisma.coinPackage.create({ data: pkg });
    }
  }

  // 2. Seed Travel Guide Packages (idempotent)
  const travelPackages = [
    {
      title: "Goa Coastal Escape",
      destination: "Goa",
      description:
        "Curated 4-day coastal experience covering North & South Goa beaches, Portuguese heritage walks, spice plantation lunch, and sunset cruise.",
      duration: "4 Days / 3 Nights",
      nights: 3,
      price: 12999,
      currency: "INR",
      includedServices: [
        "3-star beachside resort stay",
        "Daily breakfast",
        "Airport transfers",
        "North & South Goa guided sightseeing",
        "Mandovi River sunset cruise",
      ],
      excludedServices: [
        "Airfare / train tickets",
        "Personal water sports fees",
        "Lunches & dinners unless mentioned",
      ],
      contactNumber: "+919876543210",
      imageUrl:
        "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80",
      isActive: true,
    },
    {
      title: "Royal Jaipur Heritage Tour",
      destination: "Jaipur",
      description:
        "Explore the Pink City's grand forts, palaces, vibrant bazaars, and authentic Rajasthani cuisine with an expert local historian.",
      duration: "3 Days / 2 Nights",
      nights: 2,
      price: 9499,
      currency: "INR",
      includedServices: [
        "Heritage haveli stay",
        "Daily breakfast & 1 traditional dinner",
        "Private AC cab for sightseeing",
        "Local licensed guide for Amber & City Palace",
      ],
      excludedServices: [
        "Monument entry tickets",
        "Travel to/from Jaipur",
        "Shopping & tips",
      ],
      contactNumber: "+919876543211",
      imageUrl:
        "https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1200&q=80",
      isActive: true,
    },
    {
      title: "Kerala Backwaters & Munnar Hills",
      destination: "Kerala",
      description:
        "Misty tea plantations in Munnar paired with a serene houseboat stay on Alleppey's backwaters and Kathakali evening show.",
      duration: "5 Days / 4 Nights",
      nights: 4,
      price: 18999,
      currency: "INR",
      includedServices: [
        "3 nights Munnar hill resort + 1 night Alleppey houseboat",
        "All meals on houseboat, breakfast in Munnar",
        "Private chauffeur-driven vehicle",
        "Eravikulam National Park & tea museum visits",
      ],
      excludedServices: [
        "Flights / train tickets",
        "Ayurvedic spa treatments",
        "Personal expenses",
      ],
      contactNumber: "+919876543212",
      imageUrl:
        "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80",
      isActive: true,
    },
    {
      title: "Manali & Solang Valley Adventure",
      destination: "Manali",
      description:
        "Snow-capped peaks, Solang Valley adventures, Atal Tunnel excursion, and Old Manali café culture in one action-packed mountain trip.",
      duration: "5 Days / 4 Nights",
      nights: 4,
      price: 14500,
      currency: "INR",
      includedServices: [
        "Boutique mountain hotel stay",
        "Daily breakfast & dinner",
        "Solang Valley & Atal Tunnel day trip",
        "Local sightseeing cab",
      ],
      excludedServices: [
        "Paragliding / skiing / rafting fees",
        "Heater charges if applicable",
        "Volvo / flight tickets",
      ],
      contactNumber: "+919876543213",
      imageUrl:
        "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1200&q=80",
      isActive: true,
    },
  ];

  for (const pkg of travelPackages) {
    const existing = await prisma.travelPackage.findFirst({
      where: { title: pkg.title },
    });
    if (!existing) {
      await prisma.travelPackage.create({ data: pkg });
    }
  }

  console.log("Database seed completed successfully.");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
