import { Listing } from '@/types';

export const mockListings: Listing[] = [
  {
    id: '1',
    title: 'Angus Beef Cattle - Premium Quality',
    description: 'Healthy Angus beef cattle, grass-fed and ready for sale. 3 years old, excellent condition, vaccinated and well-maintained.',
    animalType: 'Cattle',
    breed: 'Angus',
    price: 1200,
    images: [
      'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?q=80&w=1170&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1584935358563-356f4b665052?q=80&w=1170&auto=format&fit=crop'
    ],
    location: 'Austin, TX',
    coordinates: {
      latitude: 30.2672,
      longitude: -97.7431
    },
    sellerId: '1',
    sellerName: 'John Farmer',
    status: 'active',
    createdAt: '2025-07-10T14:30:00Z',
    updatedAt: '2025-07-10T14:30:00Z'
  },
  {
    id: '2',
    title: 'Merino Sheep Flock - 10 Healthy Ewes',
    description: 'Premium Merino sheep with high-quality wool. Ages range from 2-4 years. All vaccinated and in excellent health.',
    animalType: 'Sheep',
    breed: 'Merino',
    price: 2500,
    images: [
      'https://images.unsplash.com/photo-1484557985045-edf25e08da73?q=80&w=1073&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1613092332873-9e2fbf9a2591?q=80&w=1170&auto=format&fit=crop'
    ],
    location: 'Bozeman, MT',
    coordinates: {
      latitude: 45.6770,
      longitude: -111.0429
    },
    sellerId: '2',
    sellerName: 'Sarah Shepherd',
    status: 'active',
    createdAt: '2025-07-15T09:45:00Z',
    updatedAt: '2025-07-15T09:45:00Z'
  },
  {
    id: '3',
    title: 'Free-Range Chickens - Rhode Island Red',
    description: 'Healthy, egg-laying Rhode Island Red chickens. Free-range raised, organic feed only. 1 year old and in peak laying condition.',
    animalType: 'Poultry',
    breed: 'Rhode Island Red',
    price: 25,
    images: [
      'https://images.unsplash.com/photo-1548550023-2bdb3c5beed7?q=80&w=1074&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1569913486515-b74bf7751574?q=80&w=1170&auto=format&fit=crop'
    ],
    location: 'Portland, OR',
    coordinates: {
      latitude: 45.5152,
      longitude: -122.6784
    },
    sellerId: '3',
    sellerName: 'Mike Poultry',
    status: 'active',
    createdAt: '2025-07-18T11:20:00Z',
    updatedAt: '2025-07-18T11:20:00Z'
  },
  {
    id: '4',
    title: 'Nubian Goats - Dairy Producers',
    description: 'Healthy Nubian dairy goats. Great milk producers, friendly temperament. Ages 1-3 years, all vaccinated and dewormed.',
    animalType: 'Goat',
    breed: 'Nubian',
    price: 350,
    images: [
      'https://images.unsplash.com/photo-1533318087102-b3ad366ed041?q=80&w=1170&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1560806175-c81b1e3a0e38?q=80&w=1074&auto=format&fit=crop'
    ],
    location: 'Burlington, VT',
    coordinates: {
      latitude: 44.4759,
      longitude: -73.2121
    },
    sellerId: '4',
    sellerName: 'Lisa Goatherd',
    status: 'active',
    createdAt: '2025-07-20T16:15:00Z',
    updatedAt: '2025-07-20T16:15:00Z'
  },
  {
    id: '5',
    title: 'Berkshire Pigs - Heritage Breed',
    description: 'Premium Berkshire pigs, heritage breed known for excellent meat quality. 6 months old, grain and pasture raised.',
    animalType: 'Pig',
    breed: 'Berkshire',
    price: 450,
    images: [
      'https://images.unsplash.com/photo-1593179357196-ea11a2e7c119?q=80&w=1170&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1583298611022-63c1b3b70878?q=80&w=1074&auto=format&fit=crop'
    ],
    location: 'Raleigh, NC',
    coordinates: {
      latitude: 35.7796,
      longitude: -78.6382
    },
    sellerId: '5',
    sellerName: 'Tom Swineherd',
    status: 'active',
    createdAt: '2025-07-22T10:30:00Z',
    updatedAt: '2025-07-22T10:30:00Z'
  },
  {
    id: '6',
    title: 'Quarter Horses - Well Trained',
    description: 'Beautiful Quarter Horses, well trained for both work and leisure riding. 5-7 years old, excellent temperament.',
    animalType: 'Horse',
    breed: 'Quarter Horse',
    price: 5500,
    images: [
      'https://images.unsplash.com/photo-1553284965-83fd3e82fa5a?q=80&w=1171&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1551884831-bbf3cdc6469e?q=80&w=1074&auto=format&fit=crop'
    ],
    location: 'Lexington, KY',
    coordinates: {
      latitude: 38.0406,
      longitude: -84.5037
    },
    sellerId: '6',
    sellerName: 'Emily Equestrian',
    status: 'active',
    createdAt: '2025-07-25T14:45:00Z',
    updatedAt: '2025-07-25T14:45:00Z'
  },
  {
    id: '7',
    title: 'Golden Retriever Puppies - AKC Registered',
    description: 'Adorable Golden Retriever puppies, 8 weeks old, AKC registered with health certificates. Vaccinated and ready for their forever homes.',
    animalType: 'Dog',
    breed: 'Golden Retriever',
    price: 1200,
    images: [
      'https://images.unsplash.com/photo-1552053831-71594a27632d?q=80&w=1124&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?q=80&w=1064&auto=format&fit=crop'
    ],
    location: 'Denver, CO',
    coordinates: {
      latitude: 39.7392,
      longitude: -104.9903
    },
    sellerId: '7',
    sellerName: 'Jennifer Breeder',
    status: 'active',
    createdAt: '2025-07-26T08:30:00Z',
    updatedAt: '2025-07-26T08:30:00Z'
  },
  {
    id: '8',
    title: 'Persian Cats - Blue Point Himalayan',
    description: 'Beautiful Persian cats with stunning blue point coloring. 2 years old, spayed/neutered, litter trained and very affectionate.',
    animalType: 'Cat',
    breed: 'Persian',
    price: 800,
    images: [
      'https://images.unsplash.com/photo-1574144611937-0df059b5ef3e?q=80&w=1064&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1596854407944-bf87f6fdd49e?q=80&w=1080&auto=format&fit=crop'
    ],
    location: 'Miami, FL',
    coordinates: {
      latitude: 25.7617,
      longitude: -80.1918
    },
    sellerId: '8',
    sellerName: 'Maria Cattery',
    status: 'active',
    createdAt: '2025-07-27T12:15:00Z',
    updatedAt: '2025-07-27T12:15:00Z'
  },
  {
    id: '9',
    title: 'Ball Python - Morph Collection',
    description: 'Stunning ball python morphs including banana, pastel, and spider. Well-established feeders, healthy and docile. Perfect for reptile enthusiasts.',
    animalType: 'Reptile',
    breed: 'Ball Python',
    price: 350,
    images: [
      'https://images.unsplash.com/photo-1531386151447-fd76ad50012f?q=80&w=1170&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1578662996442-48f60103fc96?q=80&w=1170&auto=format&fit=crop'
    ],
    location: 'Phoenix, AZ',
    coordinates: {
      latitude: 33.4484,
      longitude: -112.0740
    },
    sellerId: '9',
    sellerName: 'Alex Reptiles',
    status: 'active',
    createdAt: '2025-07-28T15:45:00Z',
    updatedAt: '2025-07-28T15:45:00Z'
  },
  {
    id: '10',
    title: 'Cockatiel Pair - Hand Tamed',
    description: 'Beautiful cockatiel pair, hand-tamed and very social. Male is a lutino, female is normal grey. Both are excellent talkers and singers.',
    animalType: 'Bird',
    breed: 'Cockatiel',
    price: 200,
    images: [
      'https://images.unsplash.com/photo-1552728089-57bdde30beb3?q=80&w=1125&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?q=80&w=1064&auto=format&fit=crop'
    ],
    location: 'Seattle, WA',
    coordinates: {
      latitude: 47.6062,
      longitude: -122.3321
    },
    sellerId: '10',
    sellerName: 'David Aviary',
    status: 'active',
    createdAt: '2025-07-29T09:20:00Z',
    updatedAt: '2025-07-29T09:20:00Z'
  },
  {
    id: '11',
    title: 'Sugar Gliders - Bonded Pair',
    description: 'Adorable sugar glider pair, fully bonded and very social. Comes with large cage, toys, and food supplies. Perfect exotic pets for experienced owners.',
    animalType: 'Exotic',
    breed: 'Sugar Glider',
    price: 450,
    images: [
      'https://images.unsplash.com/photo-1425082661705-1834bfd09dca?q=80&w=1176&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?q=80&w=1064&auto=format&fit=crop'
    ],
    location: 'Atlanta, GA',
    coordinates: {
      latitude: 33.7490,
      longitude: -84.3880
    },
    sellerId: '11',
    sellerName: 'Rachel Exotics',
    status: 'active',
    createdAt: '2025-07-29T11:30:00Z',
    updatedAt: '2025-07-29T11:30:00Z'
  },
  {
    id: '12',
    title: 'Siberian Husky - Blue Eyes',
    description: 'Beautiful Siberian Husky with striking blue eyes. 2 years old, fully trained, great with kids and other dogs. Loves outdoor activities.',
    animalType: 'Dog',
    breed: 'Siberian Husky',
    price: 1500,
    images: [
      'https://images.unsplash.com/photo-1605568427561-40dd23c2acea?q=80&w=1170&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1551717743-49959800b1f6?q=80&w=1167&auto=format&fit=crop'
    ],
    location: 'Anchorage, AK',
    coordinates: {
      latitude: 61.2181,
      longitude: -149.9003
    },
    sellerId: '12',
    sellerName: 'Arctic Kennels',
    status: 'active',
    createdAt: '2025-07-30T10:15:00Z',
    updatedAt: '2025-07-30T10:15:00Z'
  },
  {
    id: '13',
    title: 'Maine Coon Kittens - Championship Bloodline',
    description: 'Gorgeous Maine Coon kittens from championship bloodlines. 12 weeks old, vaccinated, and socialized. Known for their gentle giant personality.',
    animalType: 'Cat',
    breed: 'Maine Coon',
    price: 1000,
    images: [
      'https://images.unsplash.com/photo-1574231164645-d6f0e8553590?q=80&w=1170&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1513360371669-4adf3dd7dff8?q=80&w=1170&auto=format&fit=crop'
    ],
    location: 'Portland, ME',
    coordinates: {
      latitude: 43.6591,
      longitude: -70.2568
    },
    sellerId: '13',
    sellerName: 'Maine Coon Manor',
    status: 'active',
    createdAt: '2025-07-30T14:20:00Z',
    updatedAt: '2025-07-30T14:20:00Z'
  },
  {
    id: '14',
    title: 'Bearded Dragon - Adult Male',
    description: 'Friendly adult bearded dragon, 3 years old. Comes with 40-gallon tank, UV lighting, and all accessories. Great beginner reptile.',
    animalType: 'Reptile',
    breed: 'Bearded Dragon',
    price: 250,
    images: [
      'https://images.unsplash.com/photo-1578662996442-48f60103fc96?q=80&w=1170&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1531386151447-fd76ad50012f?q=80&w=1170&auto=format&fit=crop'
    ],
    location: 'Las Vegas, NV',
    coordinates: {
      latitude: 36.1699,
      longitude: -115.1398
    },
    sellerId: '14',
    sellerName: 'Desert Reptiles',
    status: 'active',
    createdAt: '2025-07-31T09:30:00Z',
    updatedAt: '2025-07-31T09:30:00Z'
  },
  {
    id: '15',
    title: 'African Grey Parrot - Talking Champion',
    description: 'Highly intelligent African Grey parrot with extensive vocabulary. 5 years old, DNA sexed female, excellent talker and mimic.',
    animalType: 'Bird',
    breed: 'African Grey',
    price: 2500,
    images: [
      'https://images.unsplash.com/photo-1552728089-57bdde30beb3?q=80&w=1125&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?q=80&w=1064&auto=format&fit=crop'
    ],
    location: 'Tampa, FL',
    coordinates: {
      latitude: 27.9506,
      longitude: -82.4572
    },
    sellerId: '15',
    sellerName: 'Tropical Birds Inc',
    status: 'active',
    createdAt: '2025-07-31T16:45:00Z',
    updatedAt: '2025-07-31T16:45:00Z'
  },
  {
    id: '16',
    title: 'Holland Lop Rabbits - Show Quality',
    description: 'Adorable Holland Lop rabbits with perfect ear set and conformation. Various colors available, all from show-winning parents.',
    animalType: 'Rabbit',
    breed: 'Holland Lop',
    price: 150,
    images: [
      'https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?q=80&w=1170&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1425082661705-1834bfd09dca?q=80&w=1176&auto=format&fit=crop'
    ],
    location: 'Columbus, OH',
    coordinates: {
      latitude: 39.9612,
      longitude: -82.9988
    },
    sellerId: '16',
    sellerName: 'Bunny Haven',
    status: 'active',
    createdAt: '2025-08-01T08:15:00Z',
    updatedAt: '2025-08-01T08:15:00Z'
  },
  {
    id: '17',
    title: 'Ferrets - Playful Pair',
    description: 'Two young ferrets, spayed/neutered and descented. Very playful and social, comes with multi-level cage and toys. Great apartment pets.',
    animalType: 'Exotic',
    breed: 'Ferret',
    price: 300,
    images: [
      'https://images.unsplash.com/photo-1425082661705-1834bfd09dca?q=80&w=1176&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?q=80&w=1064&auto=format&fit=crop'
    ],
    location: 'Chicago, IL',
    coordinates: {
      latitude: 41.8781,
      longitude: -87.6298
    },
    sellerId: '17',
    sellerName: 'Fuzzy Friends',
    status: 'active',
    createdAt: '2025-08-01T12:30:00Z',
    updatedAt: '2025-08-01T12:30:00Z'
  },
  {
    id: '18',
    title: 'Betta Fish - Premium Halfmoon',
    description: 'Stunning halfmoon betta fish with vibrant colors. Male, excellent fins and coloration. Comes with care instructions and starter food.',
    animalType: 'Fish',
    breed: 'Betta',
    price: 35,
    images: [
      'https://images.unsplash.com/photo-1544551763-46a013bb70d5?q=80&w=1170&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1520637836862-4d197d17c90a?q=80&w=1170&auto=format&fit=crop'
    ],
    location: 'San Diego, CA',
    coordinates: {
      latitude: 32.7157,
      longitude: -117.1611
    },
    sellerId: '18',
    sellerName: 'Aquatic Paradise',
    status: 'active',
    createdAt: '2025-08-01T15:45:00Z',
    updatedAt: '2025-08-01T15:45:00Z'
  },
  {
    id: '19',
    title: 'Chinchilla - Soft and Cuddly',
    description: 'Adorable chinchilla, 1 year old, very soft and well-socialized. Comes with dust bath supplies and premium pellets. Nocturnal and playful.',
    animalType: 'Exotic',
    breed: 'Chinchilla',
    price: 200,
    images: [
      'https://images.unsplash.com/photo-1425082661705-1834bfd09dca?q=80&w=1176&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?q=80&w=1064&auto=format&fit=crop'
    ],
    location: 'Salt Lake City, UT',
    coordinates: {
      latitude: 40.7608,
      longitude: -111.8910
    },
    sellerId: '19',
    sellerName: 'Mountain Exotics',
    status: 'active',
    createdAt: '2025-08-01T18:20:00Z',
    updatedAt: '2025-08-01T18:20:00Z'
  },
  {
    id: '20',
    title: 'German Shepherd - Working Line',
    description: 'Exceptional German Shepherd from working bloodlines. 18 months old, fully trained in basic obedience and protection. Excellent family guardian.',
    animalType: 'Dog',
    breed: 'German Shepherd',
    price: 2000,
    images: [
      'https://images.unsplash.com/photo-1551717743-49959800b1f6?q=80&w=1167&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1605568427561-40dd23c2acea?q=80&w=1170&auto=format&fit=crop'
    ],
    location: 'Milwaukee, WI',
    coordinates: {
      latitude: 43.0389,
      longitude: -87.9065
    },
    sellerId: '20',
    sellerName: 'Elite K9 Training',
    status: 'active',
    createdAt: '2025-08-02T07:30:00Z',
    updatedAt: '2025-08-02T07:30:00Z'
  },
  {
    id: '21',
    title: 'Ragdoll Cats - Blue Point Siblings',
    description: 'Beautiful Ragdoll siblings, blue point coloration with stunning blue eyes. 4 months old, very docile and affectionate breed.',
    animalType: 'Cat',
    breed: 'Ragdoll',
    price: 900,
    images: [
      'https://images.unsplash.com/photo-1596854407944-bf87f6fdd49e?q=80&w=1080&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1574144611937-0df059b5ef3e?q=80&w=1064&auto=format&fit=crop'
    ],
    location: 'Sacramento, CA',
    coordinates: {
      latitude: 38.5816,
      longitude: -121.4944
    },
    sellerId: '21',
    sellerName: 'Ragdoll Royalty',
    status: 'active',
    createdAt: '2025-08-02T11:15:00Z',
    updatedAt: '2025-08-02T11:15:00Z'
  },
  {
    id: '22',
    title: 'Leopard Gecko - Morph Collection',
    description: 'Beautiful leopard geckos in various morphs including albino, tangerine, and blizzard. Easy care reptiles, perfect for beginners.',
    animalType: 'Reptile',
    breed: 'Leopard Gecko',
    price: 120,
    images: [
      'https://images.unsplash.com/photo-1578662996442-48f60103fc96?q=80&w=1170&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1531386151447-fd76ad50012f?q=80&w=1170&auto=format&fit=crop'
    ],
    location: 'Tucson, AZ',
    coordinates: {
      latitude: 32.2226,
      longitude: -110.9747
    },
    sellerId: '22',
    sellerName: 'Gecko Galaxy',
    status: 'active',
    createdAt: '2025-08-02T14:45:00Z',
    updatedAt: '2025-08-02T14:45:00Z'
  },
  {
    id: '23',
    title: 'Conure Parrots - Sun and Green Cheek',
    description: 'Vibrant conure parrots, both sun conure and green cheek varieties. Hand-fed babies, very social and playful. Great family birds.',
    animalType: 'Bird',
    breed: 'Conure',
    price: 400,
    images: [
      'https://images.unsplash.com/photo-1552728089-57bdde30beb3?q=80&w=1125&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?q=80&w=1064&auto=format&fit=crop'
    ],
    location: 'San Antonio, TX',
    coordinates: {
      latitude: 29.4241,
      longitude: -98.4936
    },
    sellerId: '23',
    sellerName: 'Feathered Friends',
    status: 'active',
    createdAt: '2025-08-02T16:30:00Z',
    updatedAt: '2025-08-02T16:30:00Z'
  },
  {
    id: '24',
    title: 'Hedgehog - African Pygmy',
    description: 'Adorable African Pygmy hedgehog, 6 months old. Very friendly and well-socialized. Comes with cage, wheel, and care supplies.',
    animalType: 'Exotic',
    breed: 'Hedgehog',
    price: 250,
    images: [
      'https://images.unsplash.com/photo-1425082661705-1834bfd09dca?q=80&w=1176&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?q=80&w=1064&auto=format&fit=crop'
    ],
    location: 'Nashville, TN',
    coordinates: {
      latitude: 36.1627,
      longitude: -86.7816
    },
    sellerId: '24',
    sellerName: 'Prickly Pets',
    status: 'active',
    createdAt: '2025-08-02T19:00:00Z',
    updatedAt: '2025-08-02T19:00:00Z'
  },
  {
    id: '25',
    title: 'Boxer Puppies - Champion Bloodline',
    description: 'Energetic Boxer puppies from champion bloodlines. 10 weeks old, tails docked, dewclaws removed. Great with children and very loyal.',
    animalType: 'Dog',
    breed: 'Boxer',
    price: 1300,
    images: [
      'https://images.unsplash.com/photo-1552053831-71594a27632d?q=80&w=1124&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?q=80&w=1064&auto=format&fit=crop'
    ],
    location: 'Richmond, VA',
    coordinates: {
      latitude: 37.5407,
      longitude: -77.4360
    },
    sellerId: '25',
    sellerName: 'Champion Boxers',
    status: 'active',
    createdAt: '2025-08-02T20:15:00Z',
    updatedAt: '2025-08-02T20:15:00Z'
  },
  {
    id: '26',
    title: 'Bengal Cats - Spotted Beauties',
    description: 'Stunning Bengal cats with beautiful spotted patterns. Very active and intelligent breed, great for experienced cat owners. 6 months old.',
    animalType: 'Cat',
    breed: 'Bengal',
    price: 1200,
    images: [
      'https://images.unsplash.com/photo-1574144611937-0df059b5ef3e?q=80&w=1064&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1596854407944-bf87f6fdd49e?q=80&w=1080&auto=format&fit=crop'
    ],
    location: 'Minneapolis, MN',
    coordinates: {
      latitude: 44.9778,
      longitude: -93.2650
    },
    sellerId: '26',
    sellerName: 'Wild Bengal Cattery',
    status: 'active',
    createdAt: '2025-08-02T21:30:00Z',
    updatedAt: '2025-08-02T21:30:00Z'
  },
  {
    id: '27',
    title: 'Corn Snake - Docile and Beautiful',
    description: 'Gorgeous corn snake, 2 years old, very docile and easy to handle. Great beginner snake, feeds well on frozen/thawed mice.',
    animalType: 'Reptile',
    breed: 'Corn Snake',
    price: 80,
    images: [
      'https://images.unsplash.com/photo-1531386151447-fd76ad50012f?q=80&w=1170&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1578662996442-48f60103fc96?q=80&w=1170&auto=format&fit=crop'
    ],
    location: 'Oklahoma City, OK',
    coordinates: {
      latitude: 35.4676,
      longitude: -97.5164
    },
    sellerId: '27',
    sellerName: 'Snake Sanctuary',
    status: 'active',
    createdAt: '2025-08-02T22:45:00Z',
    updatedAt: '2025-08-02T22:45:00Z'
  },
  {
    id: '28',
    title: 'Macaw Parrot - Blue and Gold',
    description: 'Magnificent Blue and Gold Macaw, 8 years old, excellent talker and very social. Requires experienced bird owner due to size and needs.',
    animalType: 'Bird',
    breed: 'Macaw',
    price: 3500,
    images: [
      'https://images.unsplash.com/photo-1552728089-57bdde30beb3?q=80&w=1125&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?q=80&w=1064&auto=format&fit=crop'
    ],
    location: 'New Orleans, LA',
    coordinates: {
      latitude: 29.9511,
      longitude: -90.0715
    },
    sellerId: '28',
    sellerName: 'Exotic Wings',
    status: 'active',
    createdAt: '2025-08-02T23:20:00Z',
    updatedAt: '2025-08-02T23:20:00Z'
  },
  {
    id: '29',
    title: 'Angelfish - Breeding Pair',
    description: 'Beautiful angelfish breeding pair, proven breeders with excellent genetics. Includes fry care instructions and breeding setup advice.',
    animalType: 'Fish',
    breed: 'Angelfish',
    price: 60,
    images: [
      'https://images.unsplash.com/photo-1544551763-46a013bb70d5?q=80&w=1170&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1520637836862-4d197d17c90a?q=80&w=1170&auto=format&fit=crop'
    ],
    location: 'Kansas City, MO',
    coordinates: {
      latitude: 39.0997,
      longitude: -94.5786
    },
    sellerId: '29',
    sellerName: 'Aquarium Dreams',
    status: 'active',
    createdAt: '2025-08-03T08:00:00Z',
    updatedAt: '2025-08-03T08:00:00Z'
  },
  {
    id: '30',
    title: 'Flemish Giant Rabbits - Gentle Giants',
    description: 'Massive Flemish Giant rabbits, known for their gentle temperament despite their size. 8 months old, various colors available.',
    animalType: 'Rabbit',
    breed: 'Flemish Giant',
    price: 200,
    images: [
      'https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?q=80&w=1170&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1425082661705-1834bfd09dca?q=80&w=1176&auto=format&fit=crop'
    ],
    location: 'Des Moines, IA',
    coordinates: {
      latitude: 41.5868,
      longitude: -93.6250
    },
    sellerId: '30',
    sellerName: 'Giant Rabbit Ranch',
    status: 'active',
    createdAt: '2025-08-03T10:30:00Z',
    updatedAt: '2025-08-03T10:30:00Z'
  },
  {
    id: '31',
    title: 'Alpaca Herd - Fiber Producers',
    description: 'Beautiful alpaca herd with premium fiber quality. Ages 2-6 years, all vaccinated and sheared annually. Gentle temperament, great for fiber farms.',
    animalType: 'Other',
    breed: 'Huacaya Alpaca',
    price: 3500,
    images: [
      'https://images.unsplash.com/photo-1551717743-49959800b1f6?q=80&w=1167&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1605568427561-40dd23c2acea?q=80&w=1170&auto=format&fit=crop'
    ],
    location: 'Boulder, CO',
    coordinates: {
      latitude: 40.0150,
      longitude: -105.2705
    },
    sellerId: '31',
    sellerName: 'Mountain Alpaca Farm',
    status: 'active',
    createdAt: '2025-08-03T12:00:00Z',
    updatedAt: '2025-08-03T12:00:00Z'
  },
  {
    id: '32',
    title: 'Miniature Donkeys - Companion Animals',
    description: 'Adorable miniature donkeys, perfect as companion animals or therapy animals. Well-socialized, gentle with children, and easy to care for.',
    animalType: 'Other',
    breed: 'Miniature Donkey',
    price: 800,
    images: [
      'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?q=80&w=1170&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1584935358563-356f4b665052?q=80&w=1170&auto=format&fit=crop'
    ],
    location: 'Lexington, KY',
    coordinates: {
      latitude: 38.0406,
      longitude: -84.5037
    },
    sellerId: '32',
    sellerName: 'Mini Donkey Haven',
    status: 'active',
    createdAt: '2025-08-03T14:15:00Z',
    updatedAt: '2025-08-03T14:15:00Z'
  },
  {
    id: '33',
    title: 'Koi Fish - Premium Japanese Varieties',
    description: 'Stunning Japanese Koi fish in various colors and patterns. Champion bloodlines, perfect for ornamental ponds. Ages 2-5 years.',
    animalType: 'Fish',
    breed: 'Koi',
    price: 150,
    images: [
      'https://images.unsplash.com/photo-1544551763-46a013bb70d5?q=80&w=1170&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1520637836862-4d197d17c90a?q=80&w=1170&auto=format&fit=crop'
    ],
    location: 'Portland, OR',
    coordinates: {
      latitude: 45.5152,
      longitude: -122.6784
    },
    sellerId: '33',
    sellerName: 'Zen Koi Gardens',
    status: 'active',
    createdAt: '2025-08-03T16:30:00Z',
    updatedAt: '2025-08-03T16:30:00Z'
  },
  {
    id: '34',
    title: 'Emu Breeding Pair - Exotic Livestock',
    description: 'Healthy emu breeding pair, excellent for meat and oil production. 4 years old, proven breeders with calm temperament.',
    animalType: 'Other',
    breed: 'Emu',
    price: 2200,
    images: [
      'https://images.unsplash.com/photo-1548550023-2bdb3c5beed7?q=80&w=1074&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1569913486515-b74bf7751574?q=80&w=1170&auto=format&fit=crop'
    ],
    location: 'Amarillo, TX',
    coordinates: {
      latitude: 35.2220,
      longitude: -101.8313
    },
    sellerId: '34',
    sellerName: 'Outback Emu Ranch',
    status: 'active',
    createdAt: '2025-08-03T18:45:00Z',
    updatedAt: '2025-08-03T18:45:00Z'
  },
  {
    id: '35',
    title: 'Peacocks - Ornamental Birds',
    description: 'Magnificent peacocks with full plumage display. Perfect for estates, farms, or ornamental purposes. Various color mutations available.',
    animalType: 'Bird',
    breed: 'Peacock',
    price: 300,
    images: [
      'https://images.unsplash.com/photo-1552728089-57bdde30beb3?q=80&w=1125&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?q=80&w=1064&auto=format&fit=crop'
    ],
    location: 'Savannah, GA',
    coordinates: {
      latitude: 32.0835,
      longitude: -81.0998
    },
    sellerId: '35',
    sellerName: 'Royal Peacock Farm',
    status: 'active',
    createdAt: '2025-08-03T20:00:00Z',
    updatedAt: '2025-08-03T20:00:00Z'
  },
  {
    id: '36',
    title: 'Highland Cattle - Scottish Breed',
    description: 'Iconic Highland cattle with long shaggy coats. Hardy breed perfect for harsh climates. 3-5 years old, excellent for beef production.',
    animalType: 'Cattle',
    breed: 'Highland',
    price: 1800,
    images: [
      'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?q=80&w=1170&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1584935358563-356f4b665052?q=80&w=1170&auto=format&fit=crop'
    ],
    location: 'Missoula, MT',
    coordinates: {
      latitude: 46.8721,
      longitude: -113.9940
    },
    sellerId: '36',
    sellerName: 'Highland Heritage Ranch',
    status: 'active',
    createdAt: '2025-08-03T21:15:00Z',
    updatedAt: '2025-08-03T21:15:00Z'
  },
  {
    id: '37',
    title: 'Miniature Pigs - Teacup Varieties',
    description: 'Adorable miniature pigs, perfect as indoor pets. Well-socialized, litter trained, and very intelligent. Various colors available.',
    animalType: 'Pig',
    breed: 'Miniature Pig',
    price: 600,
    images: [
      'https://images.unsplash.com/photo-1593179357196-ea11a2e7c119?q=80&w=1170&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1583298611022-63c1b3b70878?q=80&w=1074&auto=format&fit=crop'
    ],
    location: 'Austin, TX',
    coordinates: {
      latitude: 30.2672,
      longitude: -97.7431
    },
    sellerId: '37',
    sellerName: 'Tiny Pig Paradise',
    status: 'active',
    createdAt: '2025-08-03T22:30:00Z',
    updatedAt: '2025-08-03T22:30:00Z'
  },
  {
    id: '38',
    title: 'Axolotl - Aquatic Salamanders',
    description: 'Rare axolotls in various color morphs including leucistic, golden, and wild type. Perfect for aquarium enthusiasts. Captive bred.',
    animalType: 'Exotic',
    breed: 'Axolotl',
    price: 80,
    images: [
      'https://images.unsplash.com/photo-1544551763-46a013bb70d5?q=80&w=1170&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1520637836862-4d197d17c90a?q=80&w=1170&auto=format&fit=crop'
    ],
    location: 'Madison, WI',
    coordinates: {
      latitude: 43.0731,
      longitude: -89.4012
    },
    sellerId: '38',
    sellerName: 'Aquatic Wonders',
    status: 'active',
    createdAt: '2025-08-03T23:45:00Z',
    updatedAt: '2025-08-03T23:45:00Z'
  },
  {
    id: '39',
    title: 'Llamas - Pack Animals',
    description: 'Friendly llamas trained for packing and hiking. Great temperament, well-socialized with humans. Perfect for outdoor adventures.',
    animalType: 'Other',
    breed: 'Llama',
    price: 1200,
    images: [
      'https://images.unsplash.com/photo-1551717743-49959800b1f6?q=80&w=1167&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1605568427561-40dd23c2acea?q=80&w=1170&auto=format&fit=crop'
    ],
    location: 'Flagstaff, AZ',
    coordinates: {
      latitude: 35.1983,
      longitude: -111.6513
    },
    sellerId: '39',
    sellerName: 'Desert Llama Trekking',
    status: 'active',
    createdAt: '2025-08-04T01:00:00Z',
    updatedAt: '2025-08-04T01:00:00Z'
  },
  {
    id: '40',
    title: 'Quail - Japanese Coturnix',
    description: 'Japanese Coturnix quail, excellent for egg production and meat. Hardy birds, easy to raise. Various color varieties available.',
    animalType: 'Poultry',
    breed: 'Japanese Coturnix',
    price: 15,
    images: [
      'https://images.unsplash.com/photo-1548550023-2bdb3c5beed7?q=80&w=1074&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1569913486515-b74bf7751574?q=80&w=1170&auto=format&fit=crop'
    ],
    location: 'Fresno, CA',
    coordinates: {
      latitude: 36.7378,
      longitude: -119.7871
    },
    sellerId: '40',
    sellerName: 'Valley Quail Farm',
    status: 'active',
    createdAt: '2025-08-04T02:15:00Z',
    updatedAt: '2025-08-04T02:15:00Z'
  },
  {
    id: '41',
    title: 'Miniature Horses - Show Quality',
    description: 'Beautiful miniature horses with excellent conformation. Show quality bloodlines, well-trained and gentle. Perfect for driving or showing.',
    animalType: 'Horse',
    breed: 'Miniature Horse',
    price: 2500,
    images: [
      'https://images.unsplash.com/photo-1553284965-83fd3e82fa5a?q=80&w=1171&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1551884831-bbf3cdc6469e?q=80&w=1074&auto=format&fit=crop'
    ],
    location: 'Ocala, FL',
    coordinates: {
      latitude: 29.1872,
      longitude: -82.1401
    },
    sellerId: '41',
    sellerName: 'Sunshine Mini Horses',
    status: 'active',
    createdAt: '2025-08-04T03:30:00Z',
    updatedAt: '2025-08-04T03:30:00Z'
  },
  {
    id: '42',
    title: 'Tarantulas - Exotic Arachnids',
    description: 'Various tarantula species including Chilean Rose Hair, Mexican Redknee, and Brazilian Black. Perfect for exotic pet enthusiasts.',
    animalType: 'Exotic',
    breed: 'Tarantula',
    price: 45,
    images: [
      'https://images.unsplash.com/photo-1531386151447-fd76ad50012f?q=80&w=1170&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1578662996442-48f60103fc96?q=80&w=1170&auto=format&fit=crop'
    ],
    location: 'Albuquerque, NM',
    coordinates: {
      latitude: 35.0844,
      longitude: -106.6504
    },
    sellerId: '42',
    sellerName: 'Desert Arachnids',
    status: 'active',
    createdAt: '2025-08-04T04:45:00Z',
    updatedAt: '2025-08-04T04:45:00Z'
  },
  {
    id: '43',
    title: 'Ducks - Mallard and Wood Duck',
    description: 'Beautiful waterfowl including Mallards and Wood Ducks. Great for ponds and water features. Hardy and easy to care for.',
    animalType: 'Poultry',
    breed: 'Mallard',
    price: 35,
    images: [
      'https://images.unsplash.com/photo-1548550023-2bdb3c5beed7?q=80&w=1074&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1569913486515-b74bf7751574?q=80&w=1170&auto=format&fit=crop'
    ],
    location: 'Bismarck, ND',
    coordinates: {
      latitude: 46.8083,
      longitude: -100.7837
    },
    sellerId: '43',
    sellerName: 'Prairie Waterfowl',
    status: 'active',
    createdAt: '2025-08-04T06:00:00Z',
    updatedAt: '2025-08-04T06:00:00Z'
  },
  {
    id: '44',
    title: 'Geese - Toulouse and Embden',
    description: 'Large domestic geese, excellent for meat production and as guard animals. Toulouse and Embden varieties available.',
    animalType: 'Poultry',
    breed: 'Toulouse',
    price: 50,
    images: [
      'https://images.unsplash.com/photo-1548550023-2bdb3c5beed7?q=80&w=1074&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1569913486515-b74bf7751574?q=80&w=1170&auto=format&fit=crop'
    ],
    location: 'Green Bay, WI',
    coordinates: {
      latitude: 44.5133,
      longitude: -88.0133
    },
    sellerId: '44',
    sellerName: 'Great Lakes Geese',
    status: 'active',
    createdAt: '2025-08-04T07:15:00Z',
    updatedAt: '2025-08-04T07:15:00Z'
  },
  {
    id: '45',
    title: 'Yaks - High Altitude Cattle',
    description: 'Hardy yaks adapted to high altitudes and cold climates. Excellent for fiber, milk, and meat production. 4-6 years old.',
    animalType: 'Cattle',
    breed: 'Yak',
    price: 4500,
    images: [
      'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?q=80&w=1170&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1584935358563-356f4b665052?q=80&w=1170&auto=format&fit=crop'
    ],
    location: 'Jackson, WY',
    coordinates: {
      latitude: 43.4799,
      longitude: -110.7624
    },
    sellerId: '45',
    sellerName: 'Mountain Yak Ranch',
    status: 'active',
    createdAt: '2025-08-04T08:30:00Z',
    updatedAt: '2025-08-04T08:30:00Z'
  }
];

export const animalTypes = [
  'Dog',
  'Cat',
  'Bird',
  'Reptile',
  'Fish',
  'Exotic',
  'Cattle',
  'Sheep',
  'Goat',
  'Pig',
  'Poultry',
  'Horse',
  'Rabbit',
  'Other'
];

export const popularBreeds: Record<string, string[]> = {
  'Dog': ['Golden Retriever', 'Labrador', 'German Shepherd', 'Bulldog', 'Poodle', 'Beagle', 'Rottweiler', 'Yorkshire Terrier', 'Boxer', 'Siberian Husky', 'Other'],
  'Cat': ['Persian', 'Maine Coon', 'Siamese', 'Ragdoll', 'British Shorthair', 'Abyssinian', 'Russian Blue', 'Bengal', 'Scottish Fold', 'Sphynx', 'Other'],
  'Bird': ['Cockatiel', 'Budgerigar', 'Canary', 'Lovebird', 'Conure', 'Macaw', 'African Grey', 'Cockatoo', 'Finch', 'Parakeet', 'Peacock', 'Other'],
  'Reptile': ['Ball Python', 'Bearded Dragon', 'Leopard Gecko', 'Corn Snake', 'Blue Tongue Skink', 'Iguana', 'Chameleon', 'Tortoise', 'Monitor Lizard', 'Other'],
  'Fish': ['Goldfish', 'Betta', 'Angelfish', 'Guppy', 'Neon Tetra', 'Discus', 'Cichlid', 'Molly', 'Platy', 'Catfish', 'Koi', 'Other'],
  'Exotic': ['Sugar Glider', 'Ferret', 'Chinchilla', 'Hedgehog', 'Prairie Dog', 'Capybara', 'Axolotl', 'Tarantula', 'Scorpion', 'Other'],
  'Cattle': ['Angus', 'Hereford', 'Holstein', 'Jersey', 'Charolais', 'Limousin', 'Simmental', 'Brahman', 'Highland', 'Yak', 'Other'],
  'Sheep': ['Merino', 'Suffolk', 'Dorper', 'Hampshire', 'Dorset', 'Romney', 'Corriedale', 'Other'],
  'Goat': ['Boer', 'Nubian', 'Alpine', 'Saanen', 'LaMancha', 'Pygmy', 'Nigerian Dwarf', 'Other'],
  'Pig': ['Berkshire', 'Duroc', 'Hampshire', 'Yorkshire', 'Landrace', 'Pietrain', 'Tamworth', 'Miniature Pig', 'Other'],
  'Poultry': ['Rhode Island Red', 'Leghorn', 'Plymouth Rock', 'Orpington', 'Wyandotte', 'Sussex', 'Brahma', 'Japanese Coturnix', 'Mallard', 'Toulouse', 'Other'],
  'Horse': ['Quarter Horse', 'Arabian', 'Thoroughbred', 'Morgan', 'Appaloosa', 'Paint', 'Clydesdale', 'Miniature Horse', 'Other'],
  'Rabbit': ['New Zealand', 'Californian', 'Rex', 'Flemish Giant', 'Dutch', 'Mini Lop', 'Angora', 'Holland Lop', 'Other'],
  'Other': ['Alpaca', 'Llama', 'Miniature Donkey', 'Emu', 'Other']
};