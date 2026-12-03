import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { trpc } from "@/lib/trpc";
import { CheckCircle, Home as HomeIcon, MapPin, Bed, Bath, Square, DollarSign, ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import SEO from "@/components/SEO";

const heroSlides = [
  {
    image: "https://images.unsplash.com/photo-1556912173-3bb406ef7e77?w=1920&h=1080&fit=crop",
    alt: "Bright, modern rental home kitchen",
  },
  {
    image: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=1920&h=1080&fit=crop",
    alt: "Modern apartment living room",
  },
  {
    image: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=1920&h=1080&fit=crop",
    alt: "Comfortable apartment interior",
  },
  {
    image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1920&h=1080&fit=crop",
    alt: "Contemporary rental home interior",
  },
];

export default function Home() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const { data: availableProperties } = trpc.properties.available.useQuery();
    console.log(availableProperties )
  const pennyLaneProperty = availableProperties?.find(
    (property) => property.name.toLowerCase() === "489 penny lane"
  );
  const pennyLane493Property = availableProperties?.find(
    (property) => property.name.toLowerCase() === "493 penny lane"
  );
  const hatchieStreetProperty = availableProperties?.find(
    (property) => property.name.toLowerCase() === "1317 hatchie street"
  );
  const pennyLaneDetailsHref = pennyLaneProperty
    ? `/properties/${pennyLaneProperty.id}`
    : "/properties";
  const pennyLaneRent = pennyLaneProperty
    ? (pennyLaneProperty.rentAmount / 100).toLocaleString("en-US", {
        style: "currency",
        currency: "USD",
        minimumFractionDigits: 0,
      })
    : "$1,650";
  const pennyLane493DetailsHref = pennyLane493Property
    ? `/properties/${pennyLane493Property.id}`
    : "/properties";
  const pennyLane493Rent = pennyLane493Property
    ? (pennyLane493Property.rentAmount / 100).toLocaleString("en-US", {
        style: "currency",
        currency: "USD",
        minimumFractionDigits: 0,
      })
    : "$2,500";
  const hatchieStreetDetailsHref = hatchieStreetProperty
    ? `/properties/${hatchieStreetProperty.id}`
    : "/properties";
  const hatchieStreetRentProperty = hatchieStreetProperty ?? availableProperties?.[2];
  const hatchieStreetRent = hatchieStreetRentProperty
    ? (hatchieStreetRentProperty.rentAmount / 100).toLocaleString("en-US", {
        style: "currency",
        currency: "USD",
        minimumFractionDigits: 0,
      })
    : undefined;

  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    "name": "KCO Properties, LLC",
    "description": "Quality rental homes backed by friendly, local management and responsive service.",
    "telephone": "(123) 456-7890",
    "email": "info@kcoproperties.com",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "123 Main Street",
      "addressLocality": "Your City",
      "addressRegion": "ST",
      "postalCode": "12345",
      "addressCountry": "US"
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <SEO 
        title="KCO Properties - Quality Rental Homes"
        description="Find your perfect rental home with KCO Properties. Comfortable, convenient, and customer-focused rental homes backed by responsive local management."
        structuredData={organizationSchema}
      />
      <Header />
      
      <main className="flex-1">
        {/* Full-Screen Hero Section */}
        <section className="relative h-screen flex items-center justify-center bg-gray-900">
          <div className="absolute inset-0 overflow-hidden" role="region" aria-label="Rental home photos" aria-roledescription="carousel">
            {heroSlides.map((slide, index) => (
              <img
                key={slide.image}
                src={slide.image}
                alt={slide.alt}
                aria-hidden={index !== currentSlide}
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
                  index === currentSlide ? "opacity-100" : "opacity-0"
                }`}
              />
            ))}
            <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/50 to-black/70"></div>
          </div>

          <button
            type="button"
            onClick={() => setCurrentSlide((currentSlide - 1 + heroSlides.length) % heroSlides.length)}
            className="absolute left-4 top-1/2 z-20 -translate-y-1/2 rounded-full bg-black/40 p-3 text-white transition-colors hover:bg-black/60"
            aria-label="Previous hero image"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <button
            type="button"
            onClick={() => setCurrentSlide((currentSlide + 1) % heroSlides.length)}
            className="absolute right-4 top-1/2 z-20 -translate-y-1/2 rounded-full bg-black/40 p-3 text-white transition-colors hover:bg-black/60"
            aria-label="Next hero image"
          >
            <ChevronRight className="h-6 w-6" />
          </button>

          <div className="absolute bottom-8 left-1/2 z-20 flex -translate-x-1/2 gap-3">
            {heroSlides.map((slide, index) => (
              <button
                key={slide.image}
                type="button"
                onClick={() => setCurrentSlide(index)}
                className={`h-3 rounded-full transition-all ${
                  index === currentSlide ? "w-8 bg-white" : "w-3 bg-white/50 hover:bg-white/75"
                }`}
                aria-label={`Go to hero image ${index + 1}`}
                aria-pressed={index === currentSlide}
              />
            ))}
          </div>
          
          <div className="container relative z-10 text-center text-white px-4">
            <p className="text-sm md:text-base uppercase tracking-[0.3em] mb-4 text-sky-blue font-medium">WELCOME</p>
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight">
              Find Your Next Home<br />with KCO Properties
            </h1>
            <p className="text-lg md:text-xl mb-10 max-w-2xl mx-auto text-gray-200 leading-relaxed">
              Comfortable, convenient, and customer-focused rental homes backed by responsive local management.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/vacancies">
                <Button size="lg" className="bg-sky-blue hover:bg-sky-blue/90 text-white px-8 py-6 text-lg">
                  View Available Rentals
                </Button>
              </Link>
              <Link href="/rental">
                <Button size="lg" variant="outline" className="border-2 border-white text-white hover:bg-white hover:text-primary px-8 py-6 text-lg">
                  Apply Now
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Welcome Section */}
        <section className="py-20 md:py-32 bg-white">
          <div className="container">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <p className="text-sm uppercase tracking-[0.3em] mb-4 text-sky-blue font-medium">YOUR NEW HOME AWAITS</p>
                <h2 className="text-3xl md:text-5xl font-bold mb-6 text-primary">
                  A Perfect Blend of Comfort and Convenience
                </h2>
                <p className="text-lg text-gray-600 mb-6 leading-relaxed">
                  KCO Properties offers a quality lifestyle at an affordable price point. Enjoy beautifully maintained properties with modern amenities and responsive service. Our rental homes are located in prime neighborhoods with easy access to shopping, dining, and entertainment.
                </p>
                <p className="text-lg text-gray-600 mb-8 leading-relaxed">
                  Whether you're seeking open spaces for entertaining or cozy nooks for relaxation, our range of properties ensures you'll find the perfect place to call home.
                </p>
                <Link href="/about">
                  <Button variant="outline" size="lg" className="border-primary text-primary hover:bg-primary hover:text-white">
                    Learn More About Us
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
              </div>
              <div className="relative h-[500px] rounded-lg overflow-hidden shadow-2xl">
                <img 
                  src="/luxury-interior.webp" 
                  alt="Luxury apartment interior" 
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Find Your Place Section */}
        <section className="py-20 md:py-32 bg-gray-50">
          <div className="container text-center">
            <p className="text-sm uppercase tracking-[0.3em] mb-4 text-sky-blue font-medium">FIND YOUR PLACE</p>
            <h2 className="text-3xl md:text-5xl font-bold mb-6 text-primary">
              Discover Your Perfect Home
            </h2>
            <p className="text-lg text-gray-600 mb-12 max-w-3xl mx-auto leading-relaxed">
              Browse our available properties and schedule your tour today. From studios to spacious multi-bedroom homes, we have options to fit every lifestyle and budget.
            </p>

            {/* Bedroom Filter Cards */}
            <div className="grid sm:grid-cols-3 gap-6 max-w-4xl mx-auto mb-16">
              <Link href="/properties">
                <Card className="group cursor-pointer hover:shadow-xl transition-all duration-300 border-2 hover:border-sky-blue">
                  <CardContent className="p-8 text-center">
                    <div className="text-5xl font-bold text-sky-blue mb-2">S</div>
                    <div className="text-xl font-semibold text-primary">STUDIOS</div>
                  </CardContent>
                </Card>
              </Link>
              <Link href="/properties">
                <Card className="group cursor-pointer hover:shadow-xl transition-all duration-300 border-2 hover:border-sky-blue">
                  <CardContent className="p-8 text-center">
                    <div className="text-5xl font-bold text-sky-blue mb-2">1</div>
                    <div className="text-xl font-semibold text-primary">BEDS</div>
                  </CardContent>
                </Card>
              </Link>
              <Link href="/properties">
                <Card className="group cursor-pointer hover:shadow-xl transition-all duration-300 border-2 hover:border-sky-blue">
                  <CardContent className="p-8 text-center">
                    <div className="text-5xl font-bold text-sky-blue mb-2">2+</div>
                    <div className="text-xl font-semibold text-primary">BEDS</div>
                  </CardContent>
                </Card>
              </Link>
            </div>

            {/* Featured Properties */}
            <div>
              <h3 className="text-2xl font-bold mb-8 text-primary">Featured Vacancies</h3>
              <div className="grid md:grid-cols-3 gap-8">
                <Card className="group overflow-hidden border-2 transition-all duration-300 hover:border-sky-blue/30 hover:shadow-2xl">
                  <Link href={pennyLaneDetailsHref}>
                    <div className="relative aspect-[4/3] overflow-hidden">
                      <img
                        src="/489-penny-lane.jpg"
                        alt="Interior floor plan of 489 Penny Lane"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                      <Badge className="absolute right-3 top-3 bg-green-500 text-white">
                        Available
                      </Badge>
                    </div>
                  </Link>
                  <CardContent className="p-5 text-left">
                    <Link href={pennyLaneDetailsHref}>
                      <h4 className="mb-1 text-xl font-bold text-foreground transition-colors group-hover:text-sky-blue">
                        489 Penny Lane
                      </h4>
                    </Link>
                    <div className="mb-4 flex items-center gap-1 text-sm text-muted-foreground">
                      <MapPin className="h-4 w-4" />
                      <span>Brownsville, TN</span>
                    </div>
                    <div className="mb-3 flex items-center gap-2">
                      <div className="flex items-center gap-1 text-2xl font-bold text-primary">
                        <DollarSign className="h-5 w-5" />
                        <span>{pennyLaneRent}</span>
                      </div>
                      <span className="text-sm text-muted-foreground">/month</span>
                    </div>
                    <div className="mb-4 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1"><Bed className="h-4 w-4" />2 Bed</span>
                      <span className="flex items-center gap-1"><Bath className="h-4 w-4" />1 Bath</span>
                      <span className="flex items-center gap-1"><Square className="h-4 w-4" />1,200 sqft</span>
                    </div>
                    <Badge variant="secondary" className="text-xs">
                      Duplex
                    </Badge>
                    <p className="mt-3 line-clamp-3 text-sm text-muted-foreground">
                      Beautiful 2-bedroom apartment with stunning sunset views. Modern kitchen with stainless steel appliances, in-unit washer/dryer, and private balcony; tucked away in a quiet neighborhood. Walking distance to shops and restaurants.
                    </p>
                  </CardContent>
                  <CardFooter className="flex gap-2 p-4 pt-0">
                    <Link href="/properties/1" className="flex-1">
                      <Button variant="outline" className="w-full">
                        View Details
                      </Button>
                    </Link>
                    <Link href="/rental" className="flex-1">
                      <Button className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/90">
                        Apply Now
                      </Button>
                    </Link>
                  </CardFooter>
                </Card>
                <Card className="group overflow-hidden border-2 transition-all duration-300 hover:border-sky-blue/30 hover:shadow-2xl">
                  <Link href={pennyLane493DetailsHref}>
                    <div className="relative aspect-[4/3] overflow-hidden">
                      <img
                        src="/485-penny-lane.jpg"
                        alt="Interior floor plan of 493 Penny Lane"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                      <Badge className="absolute right-3 top-3 bg-green-500 text-white">
                        Available
                      </Badge>
                    </div>
                  </Link>
                  <CardContent className="p-5 text-left">
                    <Link href={pennyLane493DetailsHref}>
                      <h4 className="mb-1 text-xl font-bold text-foreground transition-colors group-hover:text-sky-blue">
                        493 Penny Lane
                      </h4>
                    </Link>
                    <div className="mb-4 flex items-center gap-1 text-sm text-muted-foreground">
                      <MapPin className="h-4 w-4" />
                      <span>Brownsville, TN</span>
                    </div>
                    <div className="mb-3 flex items-center gap-2">
                      <div className="flex items-center gap-1 text-2xl font-bold text-primary">
                        <DollarSign className="h-5 w-5" />
                        <span>{pennyLane493Rent}</span>
                      </div>
                      <span className="text-sm text-muted-foreground">/month</span>
                    </div>
                    <div className="mb-4 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1"><Bed className="h-4 w-4" />2 Bed</span>
                      <span className="flex items-center gap-1"><Bath className="h-4 w-4" />1 Bath</span>
                      <span className="flex items-center gap-1"><Square className="h-4 w-4" />1,200 sqft</span>
                    </div>
                    <Badge variant="secondary" className="text-xs">
                      Duplex
                    </Badge>
                    <p className="mt-3 line-clamp-3 text-sm text-muted-foreground">
                      Bright and stylish 2-bedroom duplex featuring modern finishes, stainless-steel kitchen appliances, an in-unit washer and dryer, and a private balcony with stunning sunset views. Nestled in a quiet neighborhood and just a short walk to nearby shops and restaurants.
                    </p>
                  </CardContent>
                  <CardFooter className="flex gap-2 p-4 pt-0">
                    <Link href="/properties/1" className="flex-1">
                      <Button variant="outline" className="w-full">
                        View Details
                      </Button>
                    </Link>
                    <Link href="/rental" className="flex-1">
                      <Button className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/90">
                        Apply Now
                      </Button>
                    </Link>
                  </CardFooter>
                </Card>
                <Card className="group overflow-hidden border-2 transition-all duration-300 hover:border-sky-blue/30 hover:shadow-2xl">
                  <Link href={hatchieStreetDetailsHref}>
                    <div className="relative aspect-[4/3] overflow-hidden">
                      <img
                        src="/1317-hatchie-street-floor-plan.jpg"
                        alt="Interior floor plan of 1317 Hatchie Street"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                      <Badge className="absolute right-3 top-3 bg-green-500 text-white">
                        Available
                      </Badge>
                    </div>
                  </Link>
                  <CardContent className="p-5 text-left">
                    <Link href={hatchieStreetDetailsHref}>
                      <h4 className="mb-1 text-xl font-bold text-foreground transition-colors group-hover:text-sky-blue">
                        1317 Hatchie Street
                      </h4>
                    </Link>
                    <div className="mb-4 flex items-center gap-1 text-sm text-muted-foreground">
                      <MapPin className="h-4 w-4" />
                      <span>Brownsville, TN</span>
                    </div>
                    {hatchieStreetRent && (
                      <div className="mb-3 flex items-center gap-2">
                        <div className="flex items-center gap-1 text-2xl font-bold text-primary">
                          <DollarSign className="h-5 w-5" />
                          <span>{hatchieStreetRent}</span>
                        </div>
                        <span className="text-sm text-muted-foreground">/month</span>
                      </div>
                    )}
                    <div className="mb-4 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1"><Bed className="h-4 w-4" />2 Bed</span>
                      <span className="flex items-center gap-1"><Bath className="h-4 w-4" />1 Bath</span>
                      <span className="flex items-center gap-1"><Square className="h-4 w-4" />1,200 sqft</span>
                    </div>
                    <Badge variant="secondary" className="text-xs">
                      Duplex
                    </Badge>
                    <p className="mt-3 line-clamp-3 text-sm text-muted-foreground">
                      Modern 2-bedroom apartment offering sunset views, stainless-steel appliances, in-unit washer/dryer, and a private balcony. Set in a quiet, tucked-away community just steps from popular shops and restaurants.
                    </p>
                  </CardContent>
                  <CardFooter className="flex gap-2 p-4 pt-0">
                    <Link href="/properties/1" className="flex-1">
                      <Button variant="outline" className="w-full">
                        View Details
                      </Button>
                    </Link>
                    <Link href="/rental" className="flex-1">
                      <Button className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/90">
                        Apply Now
                      </Button>
                    </Link>
                  </CardFooter>
                </Card>
              </div>
              <div className="mt-12">
                <Link href="/vacancies">
                  <Button size="lg" className="bg-primary hover:bg-primary/90 text-white px-8">
                    View All Available Properties
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Amenities Section */}
        <section className="py-20 md:py-32 bg-white">
          <div className="container text-center">
            <p className="text-sm uppercase tracking-[0.3em] mb-4 text-sky-blue font-medium">AMENITIES THAT EXCITE</p>
            <h2 className="text-3xl md:text-5xl font-bold mb-6 text-primary">
              Elegant Styling & Modern Comfort
            </h2>
            <p className="text-lg text-gray-600 mb-16 max-w-3xl mx-auto leading-relaxed">
              Enjoy a number of must-have amenities to make home feel like home. Our properties provide the perfect blend of convenience and luxury for an enriched living experience.
            </p>

            <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
              <Card className="group hover:shadow-xl transition-all duration-300">
                <CardContent className="p-8 text-center">
                  <div className="w-16 h-16 bg-sky-blue/10 rounded-full flex items-center justify-center mx-auto mb-6">
                    <HomeIcon className="h-8 w-8 text-sky-blue" />
                  </div>
                  <h3 className="text-2xl font-bold mb-4 text-primary">EXPERIENCE</h3>
                  <p className="text-gray-600 leading-relaxed">
                    We are more than four walls and a roof. We create living spaces that enhance your lifestyle and provide comfort you deserve.
                  </p>
                </CardContent>
              </Card>

              <Card className="group hover:shadow-xl transition-all duration-300">
                <CardContent className="p-8 text-center">
                  <div className="w-16 h-16 bg-sky-blue/10 rounded-full flex items-center justify-center mx-auto mb-6">
                    <CheckCircle className="h-8 w-8 text-sky-blue" />
                  </div>
                  <h3 className="text-2xl font-bold mb-4 text-primary">SERVICE</h3>
                  <p className="text-gray-600 leading-relaxed">
                    We will be the bridge from a potential challenge to a perfect solution. Responsive maintenance and dedicated support.
                  </p>
                </CardContent>
              </Card>

              <Card className="group hover:shadow-xl transition-all duration-300">
                <CardContent className="p-8 text-center">
                  <div className="w-16 h-16 bg-sky-blue/10 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Square className="h-8 w-8 text-sky-blue" />
                  </div>
                  <h3 className="text-2xl font-bold mb-4 text-primary">QUALITY</h3>
                  <p className="text-gray-600 leading-relaxed">
                    We believe the difference is in the details. Well-maintained properties with modern finishes and thoughtful upgrades.
                  </p>
                </CardContent>
              </Card>

              <Card className="group hover:shadow-xl transition-all duration-300">
                <CardContent className="p-8 text-center">
                  <div className="w-16 h-16 bg-sky-blue/10 rounded-full flex items-center justify-center mx-auto mb-6">
                    <MapPin className="h-8 w-8 text-sky-blue" />
                  </div>
                  <h3 className="text-2xl font-bold mb-4 text-primary">ACCOUNTABILITY</h3>
                  <p className="text-gray-600 leading-relaxed">
                    We do what we say we will do. Transparent communication and reliable service you can count on.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="relative py-32 bg-gray-900">
          <div className="absolute inset-0 overflow-hidden">
            <img 
              src="/modern-living.jpg" 
              alt="Modern living space" 
              className="w-full h-full object-cover opacity-40"
            />
          </div>
          
          <div className="container relative z-10 text-center text-white">
            <p className="text-sm uppercase tracking-[0.3em] mb-4 text-sky-blue font-medium">MOVE-IN-READY CORPORATE SUITES</p>
            <h2 className="text-3xl md:text-5xl font-bold mb-6">
              Need a Fully Furnished Suite?
            </h2>
            <p className="text-lg md:text-xl mb-10 max-w-2xl mx-auto text-gray-200 leading-relaxed">
              Settle into comfortable corporate suites tailored for business travelers,
relocations, and extended stays—without the long-term commitment.
Complete a quick application to reserve your suite, or reach out to our team to
schedule a tour.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/apply">
                <Button size="lg" className="bg-sky-blue hover:bg-sky-blue/90 text-white px-8 py-6 text-lg">
                  Apply Now
                </Button>
              </Link>
              <Link href="/contact">
                <Button size="lg" variant="outline" className="border-2 border-white text-white hover:bg-white hover:text-primary px-8 py-6 text-lg">
                  Contact Us
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
