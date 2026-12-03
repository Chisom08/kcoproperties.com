import { Link, useRoute, useLocation } from "wouter";
import { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AvailabilityChecker from "@/components/AvailabilityChecker";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Bed, Bath, Square, MapPin, DollarSign, Calendar, Home, Check, X, ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";

const pennyLane489Images = [
  "/489-penny-lane/living-room-4.jpg",
  "/489-penny-lane/bedroom-a-8.jpg",
  "/489-penny-lane/bedroom-b-10.jpg",
  "/489-penny-lane/kitchen-5.jpg",
  "/489-penny-lane/bathroom-7.jpg",
  "/489-penny-lane/living-room-10.jpg",
  "/489-penny-lane/bedroom-b-4.jpg",
  "/489-penny-lane/kitchen-15.jpg",
  "/489-penny-lane/hallway-1.jpg",
  "/489-penny-lane/bedroom-a-5.jpg",
  "/489-penny-lane/kitchen-7.jpg",
  "/489-penny-lane/laundry-5.jpg",
  "/489-penny-lane/bathroom-3.jpg",
  "/489-penny-lane/floor-plan.jpg",
];

const pennyLane493Images = [
  "/493-penny-lane/living-room-1.jpg",
  "/493-penny-lane/kitchen-5.jpg",
  "/493-penny-lane/bedroom-1-2.jpg",
  "/493-penny-lane/bedroom-2-2.jpg",
  "/493-penny-lane/living-room-5.jpg",
  "/493-penny-lane/bedroom-1-4.jpg",
  "/493-penny-lane/bedroom-2-5.jpg",
  "/493-penny-lane/bathroom-1.jpg",
  "/493-penny-lane/kitchen-cabinets.jpg",
  "/493-penny-lane/kitchen-sink.jpg",
  "/493-penny-lane/bathroom-7.jpg",
  "/493-penny-lane/laundry.jpg",
  "/493-penny-lane/corridor-1.jpg",
  "/493-penny-lane/dining-room.jpg",
  "/493-penny-lane/floor-plan.jpg",
];

const pennyLane485Images = [
  "/485-penny-lane/kitchen.jpg",
  "/485-penny-lane/room-1.jpg",
  "/485-penny-lane/room-2.jpg",
  "/485-penny-lane/room-3.jpg",
  "/485-penny-lane/room-4.jpg",
  "/485-penny-lane/room-5.jpg",
  "/485-penny-lane/bathroom-1.jpg",
  "/485-penny-lane/bathroom-2.jpg",
  "/485-penny-lane/bathroom-vanity.jpg",
  "/485-penny-lane/closet.jpg",
  "/485-penny-lane/laundry.jpg",
  "/485-penny-lane/hallway.jpg",
  "/485-penny-lane/floor-plan.jpg",
];

const pennyLane481Images = [
  "/481-penny-lane/hallway.jpg",
  "/481-penny-lane/room-1.jpg",
  "/481-penny-lane/room-2.jpg",
  "/481-penny-lane/room-3.jpg",
  "/481-penny-lane/room-4.jpg",
  "/481-penny-lane/room-5.jpg",
  "/481-penny-lane/bathroom.jpg",
  "/481-penny-lane/laundry.jpg",
  "/481-penny-lane/floor-plan.jpg",
];

const hatchieStreetImages = [
  "/1317-hatchie-street/living-room-1.jpg",
  "/1317-hatchie-street/kitchen-1.jpg",
  "/1317-hatchie-street/bedroom-1.jpg",
  "/1317-hatchie-street/living-room-2.jpg",
  "/1317-hatchie-street/kitchen-2.jpg",
  "/1317-hatchie-street/bedroom-2.jpg",
  "/1317-hatchie-street/dining-room.jpg",
  "/1317-hatchie-street/bathroom.jpg",
  "/1317-hatchie-street/bathroom-vanity.jpg",
  "/1317-hatchie-street/hallway.jpg",
  "/1317-hatchie-street/laundry.jpg",
  "/1317-hatchie-street/floor-plan-3d.jpg",
  "/1317-hatchie-street/floor-plan.jpg",
];

const hatchieStreet1319Images = [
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

export default function PropertyDetail() {
  const [, params] = useRoute("/properties/:id");
  const [, setLocation] = useLocation();
  const propertyId = params?.id ? parseInt(params.id) : 0;
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  
  const { data: property, isLoading } = trpc.properties.getById.useQuery(
    { id: propertyId },
    { enabled: propertyId > 0 }
  );

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <p className="text-muted-foreground">Loading property details...</p>
        </main>
        <Footer />
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-muted-foreground text-lg mb-4">Property not found</p>
            <Link href="/properties">
              <Button>Back to Properties</Button>
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // Parse images from JSON string
  const images = property.images ? JSON.parse(property.images) : [];
  const displayImages =
    propertyId === 1
      ? pennyLane489Images
      : propertyId === 2
        ? pennyLane493Images
        : propertyId === 3
          ? pennyLane485Images
          : propertyId === 4
            ? pennyLane481Images
            : propertyId === 5
              ? hatchieStreetImages
              : propertyId === 6
                ? hatchieStreet1319Images
                : images.length > 0
                  ? images
                  : ['https://placehold.co/1200x800/E1E7EF/1F2937?text=Property'];
  
  // Parse amenities
  const amenities = property.amenities ? JSON.parse(property.amenities) : [];
  
  // Parse utilities
  const utilities = property.utilitiesIncluded ? JSON.parse(property.utilitiesIncluded) : [];

  const hasPennyLanePriceOverride = [1, 2, 3, 4, 5].includes(propertyId);
  const displayRentAmount = hasPennyLanePriceOverride ? 120000 : property.rentAmount;
  const displayDepositAmount = hasPennyLanePriceOverride ? 120000 : property.depositAmount;

  const propertyDetails =
    propertyId === 1
      ? {
          name: "Penny Lane Duplex",
          address: "489 Penny Lane, Brownsville, TN",
          bedrooms: 2,
          bathrooms: 1,
          squareFeet: 1200,
          propertyType: "Duplex",
        }
      : propertyId === 2
        ? {
            name: "Penny Lane Duplex",
            address: "493 Penny Lane, Brownsville, TN",
            bedrooms: 2,
            bathrooms: 1,
            squareFeet: 1200,
            propertyType: "Duplex",
          }
        : propertyId === 3
          ? {
              name: "Penny Lane Duplex",
              address: "485 Penny Lane, Brownsville, TN",
              bedrooms: 2,
              bathrooms: 1,
              squareFeet: 1200,
              propertyType: "Duplex",
            }
          : propertyId === 4
            ? {
                name: "Penny Lane Duplex",
                address: "481 Penny Lane, Brownsville, TN",
                bedrooms: 2,
                bathrooms: 1,
                squareFeet: 1200,
                propertyType: "Duplex",
              }
            : propertyId === 5
              ? {
                  name: "Hatchie Street Duplex",
                  address: "1317 Hatchie Street, Brownsville, TN",
                  bedrooms: 2,
                  bathrooms: 1,
                  squareFeet: 1200,
                  propertyType: "Duplex",
                }
              : propertyId === 6
                ? {
                    name: "Hatchie Street Duplex",
                    address: "1319 Hatchie Street, Brownsville, TN",
                    bedrooms: 2,
                    bathrooms: 1,
                    squareFeet: 1200,
                    propertyType: "Duplex",
                  }
                : {
                    name: property.name,
                    address: `${property.address}, ${property.city}, ${property.state} ${property.zipCode}`,
                    bedrooms: property.bedrooms,
                    bathrooms: property.bathrooms / 10,
                    squareFeet: property.squareFeet,
                    propertyType: property.propertyType,
                  };
  
  // Format rent amount (stored in cents)
  const rentAmount = (displayRentAmount / 100).toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
  });
  
  const depositAmount = (displayDepositAmount / 100).toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
  });

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % displayImages.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + displayImages.length) % displayImages.length);
  };

  const handleScheduleTour = () => {
    setLocation(`/properties/${property.id}/schedule-tour`);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1">
        {/* Image Gallery */}
        <section className="bg-gradient-to-b from-slate-950 via-slate-900 to-background">
          <div className="container py-8 md:py-10">
            <div className="mx-auto max-w-6xl">
              <div className="mb-4 flex items-end justify-between gap-4 px-1 text-white">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-300">
                    Photo gallery
                  </p>
                  <h2 className="mt-1 text-lg font-semibold sm:text-xl">{propertyDetails.name}</h2>
                </div>
                <span className="shrink-0 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-sm text-white/90 backdrop-blur">
                  {currentImageIndex + 1}{" "}
                  <span className="text-white/50">/</span> {displayImages.length}
                </span>
              </div>

              <div className="group relative aspect-[4/3] max-h-[720px] overflow-hidden rounded-2xl border border-white/10 bg-slate-950 shadow-2xl sm:aspect-[16/10]">
                <img
                  key={displayImages[currentImageIndex]}
                  src={displayImages[currentImageIndex]}
                  alt={`${propertyDetails.name} - Image ${currentImageIndex + 1}`}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.015]"
                />

                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/10" />

                {displayImages.length > 1 && (
                  <>
                    <button
                      onClick={prevImage}
                      className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/35 text-white shadow-lg backdrop-blur-md transition hover:scale-105 hover:bg-white hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:left-5 sm:h-12 sm:w-12"
                      aria-label="Previous image"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      onClick={nextImage}
                      className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/35 text-white shadow-lg backdrop-blur-md transition hover:scale-105 hover:bg-white hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:right-5 sm:h-12 sm:w-12"
                      aria-label="Next image"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}
              </div>

              {displayImages.length > 1 && (
                <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
                  {displayImages.map((image: string, index: number) => (
                    <button
                      key={image}
                      onClick={() => setCurrentImageIndex(index)}
                      aria-label={`Show image ${index + 1}`}
                      aria-pressed={index === currentImageIndex}
                      className={`relative aspect-[4/3] w-24 shrink-0 overflow-hidden rounded-lg border-2 transition sm:w-28 ${
                        index === currentImageIndex
                          ? "border-sky-300 shadow-lg shadow-sky-950/40"
                          : "border-white/10 opacity-65 hover:border-white/50 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={image}
                        alt=""
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Property Details */}
        <section className="py-12">
          <div className="container">
            <div className="grid lg:grid-cols-3 gap-8">
              {/* Main Content */}
              <div className="lg:col-span-2 space-y-8">
                <div>
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h1 className="text-3xl md:text-4xl font-bold mb-2">{propertyDetails.name}</h1>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <MapPin className="h-5 w-5" />
                        <span className="text-lg">
                          {propertyDetails.address}
                        </span>
                      </div>
                    </div>
                    {property.isAvailable && (
                      <Badge className="bg-green-500 text-white text-lg px-4 py-2">
                        Available
                      </Badge>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-6 text-lg">
                    <div className="flex items-center gap-2">
                      <Bed className="h-5 w-5 text-muted-foreground" />
                      <span className="font-medium">{propertyDetails.bedrooms}</span>
                      <span className="text-muted-foreground">Bedrooms</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Bath className="h-5 w-5 text-muted-foreground" />
                      <span className="font-medium">{propertyDetails.bathrooms}</span>
                      <span className="text-muted-foreground">Bathrooms</span>
                    </div>
                    {propertyDetails.squareFeet && (
                      <div className="flex items-center gap-2">
                        <Square className="h-5 w-5 text-muted-foreground" />
                        <span className="font-medium">{propertyDetails.squareFeet.toLocaleString()}</span>
                        <span className="text-muted-foreground">sqft</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <Home className="h-5 w-5 text-muted-foreground" />
                      <span className="font-medium">{propertyDetails.propertyType}</span>
                    </div>
                  </div>
                </div>

                {/* Availability Checker */}
                <AvailabilityChecker propertyId={property.id} />

                {/* Description */}
                {property.description && (
                  <Card>
                    <CardContent className="p-6">
                      <h2 className="text-2xl font-semibold mb-4">Description</h2>
                      <p className="text-muted-foreground leading-relaxed">{property.description}</p>
                    </CardContent>
                  </Card>
                )}

                {/* Amenities */}
                {amenities.length > 0 && (
                  <Card>
                    <CardContent className="p-6">
                      <h2 className="text-2xl font-semibold mb-4">Amenities</h2>
                      <div className="grid md:grid-cols-2 gap-3">
                        {amenities.map((amenity: string, index: number) => (
                          <div key={index} className="flex items-center gap-2">
                            <Check className="h-5 w-5 text-secondary" />
                            <span>{amenity}</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Virtual Tour */}
                {property.virtualTourUrl && (
                  <Card>
                    <CardContent className="p-6">
                      <h2 className="text-2xl font-semibold mb-4">Virtual Tour</h2>
                      <div className="aspect-video rounded-lg overflow-hidden">
                        <iframe
                          src={property.virtualTourUrl}
                          className="w-full h-full"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          title="Virtual Tour"
                        />
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Additional Details */}
                <Card>
                  <CardContent className="p-6">
                    <h2 className="text-2xl font-semibold mb-4">Property Details</h2>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="flex justify-between py-2 border-b">
                        <span className="text-muted-foreground">Property Type</span>
                        <span className="font-medium">{propertyDetails.propertyType}</span>
                      </div>
                      <div className="flex justify-between py-2 border-b">
                        <span className="text-muted-foreground">Pets Allowed</span>
                        <span className="font-medium flex items-center gap-1">
                          {property.petsAllowed ? (
                            <>
                              <Check className="h-4 w-4 text-green-500" />
                              Yes
                            </>
                          ) : (
                            <>
                              <X className="h-4 w-4 text-red-500" />
                              No
                            </>
                          )}
                        </span>
                      </div>
                      {utilities.length > 0 && (
                        <div className="flex justify-between py-2 border-b md:col-span-2">
                          <span className="text-muted-foreground">Utilities Included</span>
                          <span className="font-medium">{utilities.join(', ')}</span>
                        </div>
                      )}
                      {property.availableDate && (
                        <div className="flex justify-between py-2 border-b md:col-span-2">
                          <span className="text-muted-foreground">Available Date</span>
                          <span className="font-medium">
                            {new Date(property.availableDate).toLocaleDateString()}
                          </span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                <Card className="sticky top-24">
                  <CardContent className="p-6 space-y-6">
                    <div>
                      <div className="flex items-baseline gap-2 mb-1">
                        <DollarSign className="h-6 w-6 text-primary" />
                        <span className="text-4xl font-bold text-primary">{rentAmount}</span>
                        <span className="text-muted-foreground">/month</span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Security Deposit: {depositAmount}
                      </p>
                    </div>

                    {property.isAvailable ? (
                      <div className="space-y-3">
                        <Link href={`/apply?propertyId=${property.id}`}>
                          <Button className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/90" size="lg">
                            Apply Now
                          </Button>
                        </Link>
                        <Button
                          variant="outline"
                          className="w-full"
                          size="lg"
                          onClick={handleScheduleTour}
                        >
                          <Calendar className="h-4 w-4 mr-2" />
                          Schedule Tour
                        </Button>
                      </div>
                    ) : (
                      <div className="text-center py-4">
                        <Badge variant="secondary" className="text-lg px-4 py-2">
                          Not Currently Available
                        </Badge>
                      </div>
                    )}

                    <div className="pt-6 border-t">
                      <h3 className="font-semibold mb-3">Questions?</h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        Contact us for more information about this property.
                      </p>
                      <Link href="/contact">
                        <Button variant="outline" className="w-full">
                          Contact Us
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </section>
      </main>
      
      <Footer />
    </div>
  );
}
