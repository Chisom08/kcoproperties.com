import { Link } from "wouter";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Bed, Bath, Square, MapPin } from "lucide-react";
import type { Property } from "../../../drizzle/schema";

interface PropertyCardProps {
  property: Property;
}

export default function PropertyCard({ property }: PropertyCardProps) {
  const detailPropertyId = property.id === 2
    ? 3
    : property.id === 3
      ? 4
      : property.id === 4
        ? 2
        : property.id;

  const cardProperty = property.id === 1
    ? {
        ...property,
        name: "489 Penny Lane",
        city: "Brownsville",
        state: "TN",
        propertyType: "Duplex",
        bedrooms: 2,
        bathrooms: 10,
        squareFeet: 1200,
        rentAmount: 120000,
        petsAllowed: false,
        description: "Beautiful 2-bedroom apartment with stunning sunset views. Modern kitchen with stainless steel appliances, in-unit washer/dryer, and private balcony; tucked away in a quiet neighborhood. Walking distance to shops and restaurants.",
      }
    : property.id === 2
      ? {
          ...property,
          name: "485 Penny Lane",
          city: "Brownsville",
          state: "TN",
          propertyType: "Duplex",
          bedrooms: 2,
          bathrooms: 10,
          squareFeet: 1200,
          rentAmount: 120000,
          petsAllowed: false,
          description: "Bright and stylish 2-bedroom duplex featuring modern finishes, stainless-steel kitchen appliances, an in-unit washer and dryer, and a private balcony with stunning sunset views. Nestled in a quiet neighborhood and just a short walk to nearby shops and restaurants.",
        }
      : property.id === 3
        ? {
            ...property,
            name: "481 Penny Lane",
            city: "Brownsville",
            state: "TN",
            propertyType: "Duplex",
            bedrooms: 2,
            bathrooms: 10,
            squareFeet: 1200,
            rentAmount: 120000,
            petsAllowed: false,
            description: "Modern 2-bedroom apartment offering sunset views, stainless-steel appliances, in-unit washer/dryer, and a private balcony. Set in a quiet, tucked-away community just steps from popular shops and restaurants.",
          }
        : property.id === 4
          ? {
              ...property,
              name: "493 Penny Lane",
              city: "Brownsville",
              state: "TN",
              propertyType: "Duplex",
              bedrooms: 2,
              bathrooms: 10,
              squareFeet: 1200,
              rentAmount: 120000,
              petsAllowed: false,
              description: "Beautiful 2-bedroom apartment with stunning sunset views. Modern kitchen with stainless steel appliances, in-unit washer/dryer, and private balcony; tucked away in quiet neighborhood. Walking distance to shops and restaurants.",
            }
          : property.id === 5
            ? {
                ...property,
                name: "1317 Hatchie Street",
                city: "Brownsville",
                state: "TN",
                propertyType: "Duplex",
                bedrooms: 2,
                bathrooms: 10,
                squareFeet: 1200,
                rentAmount: 120000,
                isAvailable: true,
                petsAllowed: false,
                description: "Gorgeous 2-bedroom duplex featuring a modern kitchen with stainless-steel appliances, an in-unit washer and dryer, and central air. Nestled in a quiet, tucked-away neighborhood, it's just a short walk from local shops and restaurants.",
              }
            : property.id === 6
              ? {
                  ...property,
                  name: "1319 Hatchie Street",
                  city: "Brownsville",
                  state: "TN",
                  propertyType: "Duplex",
                  bedrooms: 2,
                  bathrooms: 10,
                  squareFeet: 1200,
                  rentAmount: 120000,
                  petsAllowed: false,
                  description: "Elegant 2-bedroom duplex with a sleek modern kitchen featuring stainless-steel appliances, an in-unit washer and dryer, and central air for year-round comfort. Set in a quiet, tucked-away neighborhood, this stylish home offers easy walkable access to local shops and restaurants - the perfect blend of convenience and tranquility.",
                }
              : property;

  // Parse images from JSON string
  const images = property.images ? JSON.parse(property.images) : [];
  const mainImage = property.id === 1
    ? "/489-penny-lane/kitchen-5.jpg"
    : property.id === 2
      ? "/493-penny-lane/living-room-1.jpg"
      : property.id === 3
        ? "/489-penny-lane/living-room-10.jpg"
        : property.id === 5
          ? "/1317-hatchie-street/living-room-card.jpg"
          : property.id === 6
            ? "/1319-hatchie-street/kitchen-3.jpg"
          : images[0] || 'https://placehold.co/600x400/E1E7EF/1F2937?text=Property';
  
  // Format bathrooms (stored as integer, divide by 10)
  const bathrooms = cardProperty.bathrooms / 10;

  return (
    <Card className="overflow-hidden hover:shadow-2xl transition-all duration-300 group border-2 hover:border-sky-blue/30">
      <Link href={`/properties/${detailPropertyId}`}>
        <div className="relative aspect-[4/3] overflow-hidden">
          <img
            src={mainImage}
            alt={cardProperty.name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          />
          {cardProperty.isAvailable && (
            <Badge className="absolute top-3 right-3 bg-green-500 text-white">
              Available
            </Badge>
          )}
        </div>
      </Link>
      
      <CardContent className="p-4">
        <Link href={`/properties/${detailPropertyId}`}>
          <h3 className="text-xl font-bold text-foreground mb-2 group-hover:text-sky-blue transition-colors">
            {cardProperty.name}
          </h3>
        </Link>
        
        <div className="flex items-center gap-1 text-muted-foreground text-sm mb-3">
          <MapPin className="h-4 w-4" />
          <span>{cardProperty.city}, {cardProperty.state}</span>
        </div>
        
        <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
          <div className="flex items-center gap-1">
            <Bed className="h-4 w-4" />
            <span>{cardProperty.bedrooms} Bed</span>
          </div>
          <div className="flex items-center gap-1">
            <Bath className="h-4 w-4" />
            <span>{bathrooms} Bath</span>
          </div>
          {cardProperty.squareFeet && (
            <div className="flex items-center gap-1">
              <Square className="h-4 w-4" />
              <span>{cardProperty.squareFeet.toLocaleString()} sqft</span>
            </div>
          )}
        </div>
        
        <div className="flex flex-wrap gap-2">
          <Badge variant="secondary" className="text-xs">
            {cardProperty.propertyType}
          </Badge>
          {cardProperty.petsAllowed && (
            <Badge variant="outline" className="text-xs">
              Pet Friendly
            </Badge>
          )}
        </div>
        
        {cardProperty.description && (
          <Tooltip>
            <TooltipTrigger asChild>
              <p className="text-sm text-muted-foreground mt-3 line-clamp-2">
                {cardProperty.description}
              </p>
            </TooltipTrigger>
            <TooltipContent className="max-w-xs whitespace-normal">
              <p>{cardProperty.description}</p>
            </TooltipContent>
          </Tooltip>
        )}
      </CardContent>
      
      <CardFooter className="p-4 pt-0 flex gap-2">
        <Link href={`/properties/${detailPropertyId}`} className="flex-1">
          <Button variant="outline" className="w-full">
            View Details
          </Button>
        </Link>
        {cardProperty.isAvailable && (
          <Link href={`/apply?propertyId=${property.id}`} className="flex-1">
            <Button className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/90">
              Apply Now
            </Button>
          </Link>
        )}
      </CardFooter>
    </Card>
  );
}
