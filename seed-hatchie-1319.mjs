import "dotenv/config";
import { asc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { properties, units } from "./drizzle/schema.ts";

const propertyId = 6;
const address = "1319 Hatchie Street";
const images = [
  "/1319-hatchie-street/living-room-1.jpg",
  "/1319-hatchie-street/living-room-2.jpg",
  "/1319-hatchie-street/living-room-3.jpg",
  "/1319-hatchie-street/kitchen-1.jpg",
  "/1319-hatchie-street/kitchen-2.jpg",
  "/1319-hatchie-street/kitchen-3.jpg",
  "/1319-hatchie-street/kitchen-4.jpg",
  "/1319-hatchie-street/bedroom-1.jpg",
  "/1319-hatchie-street/bedroom-2.jpg",
  "/1319-hatchie-street/bedroom-3.jpg",
  "/1319-hatchie-street/bedroom-4.jpg",
  "/1319-hatchie-street/bedroom-5.jpg",
  "/1319-hatchie-street/bedroom-6.jpg",
  "/1319-hatchie-street/bedroom-7.jpg",
  "/1319-hatchie-street/bedroom-8.jpg",
  "/1319-hatchie-street/bedroom-9.jpg",
  "/1319-hatchie-street/bathroom-1.jpg",
  "/1319-hatchie-street/bathroom-2.jpg",
  "/1319-hatchie-street/bathroom-3.jpg",
  "/1319-hatchie-street/bathroom-vanity.jpg",
  "/1319-hatchie-street/hallway-1.jpg",
  "/1319-hatchie-street/laundry.jpg",
  "/1319-hatchie-street/floor-plan.jpg",
];

async function seed() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required");
  }

  const db = drizzle(process.env.DATABASE_URL);

  try {
    await db.transaction(async (tx) => {
      const [existingProperty] = await tx
        .select()
        .from(properties)
        .where(eq(properties.id, propertyId))
        .limit(1);

      if (existingProperty && existingProperty.address !== address) {
        throw new Error(
          `Property ID ${propertyId} is already assigned to ${existingProperty.address}; refusing to overwrite it.`
        );
      }

      const property = {
        name: "Hatchie Street Duplex",
        address,
        city: "Brownsville",
        state: "TN",
        zipCode: "38012",
        propertyType: "Duplex",
        bedrooms: 2,
        bathrooms: 10,
        squareFeet: 1200,
        rentAmount: 120000,
        depositAmount: 120000,
        isAvailable: true,
        availableDate: new Date(),
        description: "Two-bedroom, one-bathroom duplex at 1319 Hatchie Street.",
        amenities: JSON.stringify([]),
        petsAllowed: false,
        utilitiesIncluded: JSON.stringify([]),
        images: JSON.stringify(images),
      };

      if (existingProperty) {
        await tx
          .update(properties)
          .set(property)
          .where(eq(properties.id, propertyId));
      } else {
        await tx.insert(properties).values({ id: propertyId, ...property });
      }

      const [existingUnit] = await tx
        .select()
        .from(units)
        .where(eq(units.propertyId, propertyId))
        .orderBy(asc(units.unitNumber))
        .limit(1);

      const unit = {
        unitNumber: "1",
        floor: 1,
        bedrooms: 2,
        bathrooms: 10,
        squareFeet: 1200,
        rentAmount: 120000,
        depositAmount: 120000,
        isAvailable: true,
        availableDate: new Date(),
        amenities: JSON.stringify([]),
        images: JSON.stringify(images),
      };

      if (existingUnit) {
        await tx.update(units).set(unit).where(eq(units.id, existingUnit.id));
      } else {
        await tx.insert(units).values({ propertyId, ...unit });
      }
    });

    console.log("Ensured property 6 and its available unit.");
  } finally {
    await db.$client.end();
  }
}

seed().catch((error) => {
  console.error("Failed to seed 1319 Hatchie Street:", error);
  process.exitCode = 1;
});
