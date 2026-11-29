<?php

namespace Database\Seeders;

use App\Models\House;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class HouseSeeder extends Seeder
{
    public function run(): void
    {
        $cities = [
            ['city' => 'Berlin', 'district' => 'Mitte', 'postal' => '10117', 'street' => 'Friedrichstraße', 'base_price' => 125],
            ['city' => 'Munich', 'district' => 'Schwabing', 'postal' => '80801', 'street' => 'Leopoldstraße', 'base_price' => 165],
            ['city' => 'Hamburg', 'district' => 'HafenCity', 'postal' => '20457', 'street' => 'Am Sandtorkai', 'base_price' => 130],
            ['city' => 'Frankfurt', 'district' => 'Westend', 'postal' => '60325', 'street' => 'Bockenheimer Landstraße', 'base_price' => 145],
            ['city' => 'Cologne', 'district' => 'Belgisches Viertel', 'postal' => '50674', 'street' => 'Aachener Straße', 'base_price' => 115],
            ['city' => 'Stuttgart', 'district' => 'Mitte', 'postal' => '70173', 'street' => 'Königstraße', 'base_price' => 120],
            ['city' => 'Düsseldorf', 'district' => 'Stadtmitte', 'postal' => '40212', 'street' => 'Immermannstraße', 'base_price' => 122],
            ['city' => 'Leipzig', 'district' => 'Plagwitz', 'postal' => '04229', 'street' => 'Karl-Heine-Straße', 'base_price' => 88],
            ['city' => 'Dortmund', 'district' => 'Kreuzviertel', 'postal' => '44137', 'street' => 'Rheinische Straße', 'base_price' => 82],
            ['city' => 'Essen', 'district' => 'Rüttenscheid', 'postal' => '45130', 'street' => 'Rüttenscheider Straße', 'base_price' => 84],
            ['city' => 'Bremen', 'district' => 'Schnoor', 'postal' => '28195', 'street' => 'Obernstraße', 'base_price' => 92],
            ['city' => 'Dresden', 'district' => 'Neustadt', 'postal' => '01099', 'street' => 'Alaunstraße', 'base_price' => 90],
            ['city' => 'Hanover', 'district' => 'List', 'postal' => '30163', 'street' => 'Podbielskistraße', 'base_price' => 95],
            ['city' => 'Nuremberg', 'district' => 'Altstadt', 'postal' => '90403', 'street' => 'Königstorgraben', 'base_price' => 98],
            ['city' => 'Duisburg', 'district' => 'Neudorf', 'postal' => '47057', 'street' => 'Mülheimer Straße', 'base_price' => 78],
            ['city' => 'Bochum', 'district' => 'Ehrenfeld', 'postal' => '44789', 'street' => 'Kortumstraße', 'base_price' => 80],
            ['city' => 'Wuppertal', 'district' => 'Elberfeld', 'postal' => '42103', 'street' => 'Friedrich-Ebert-Straße', 'base_price' => 76],
            ['city' => 'Bielefeld', 'district' => 'Mitte', 'postal' => '33602', 'street' => 'Bahnhofstraße', 'base_price' => 79],
            ['city' => 'Bonn', 'district' => 'Südstadt', 'postal' => '53113', 'street' => 'Poppelsdorfer Allee', 'base_price' => 105],
            ['city' => 'Münster', 'district' => 'Kreuzviertel', 'postal' => '48143', 'street' => 'Prinzipalmarkt', 'base_price' => 102],
        ];

        $styles = [
            ['label' => 'Minimalist Apartment', 'type' => 'Apartment', 'mult' => 1.0, 'sqm' => 68, 'beds' => 2, 'baths' => 1, 'guests' => 3],
            ['label' => 'Nordic Loft', 'type' => 'Loft', 'mult' => 1.25, 'sqm' => 92, 'beds' => 2, 'baths' => 2, 'guests' => 4],
            ['label' => 'Compact Studio', 'type' => 'Studio', 'mult' => 0.82, 'sqm' => 42, 'beds' => 1, 'baths' => 1, 'guests' => 2],
            ['label' => 'Urban Townhouse', 'type' => 'House', 'mult' => 1.45, 'sqm' => 125, 'beds' => 3, 'baths' => 2, 'guests' => 6],
            ['label' => 'Architectural Residence', 'type' => 'Villa', 'mult' => 1.75, 'sqm' => 165, 'beds' => 4, 'baths' => 3, 'guests' => 8],
        ];

        $rawPhotos = [
            'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0',
            'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c',
            'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d',
            'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea',
            'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3',
            'https://images.unsplash.com/photo-1600573472591-ee6b68d14c68',
            'https://images.unsplash.com/photo-1600607687644-c7171b42498f',
            'https://images.unsplash.com/photo-1600210491892-03d54c0aaf87',
            'https://images.unsplash.com/photo-1600566752355-35792bedcfea',
            'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d',
            'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace',
            'https://images.unsplash.com/photo-1616486029423-aaa4789e8c9a',
            'https://images.unsplash.com/photo-1616486029423-aaa4789e8c9a',
            'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6',
            'https://images.unsplash.com/photo-1618220179428-22790b461013',
            'https://images.unsplash.com/photo-1615874694520-474822394e73',
            'https://images.unsplash.com/photo-1615874959474-d609969a20ed',
            'https://images.unsplash.com/photo-1616486029423-aaa4789e8c9a',
            'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace',
            'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6',
            'https://images.unsplash.com/photo-1616486029423-aaa4789e8c9a',
            'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0',
            'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c',
            'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d',
            'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea',
            'https://images.unsplash.com/photo-1600573472591-ee6b68d14c68',
            'https://images.unsplash.com/photo-1600607687644-c7171b42498f',
            'https://images.unsplash.com/photo-1600210491892-03d54c0aaf87',
            'https://images.unsplash.com/photo-1600566752355-35792bedcfea',
            'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace',
            'https://images.unsplash.com/photo-1600121848594-d8644e57abab',
            'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c',
            'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3',
            'https://images.unsplash.com/photo-1600210491892-03d54c0aaf87',
            'https://images.unsplash.com/photo-1618220179428-22790b461013',
            'https://images.unsplash.com/photo-1615874694520-474822394e73',
            'https://images.unsplash.com/photo-1615874959474-d609969a20ed',
            'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea',
            'https://images.unsplash.com/photo-1600607687644-c7171b42498f',
            'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0',
            'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d',
            'https://images.unsplash.com/photo-1600573472591-ee6b68d14c68',
            'https://images.unsplash.com/photo-1616486029423-aaa4789e8c9a',
            'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6',
            'https://images.unsplash.com/photo-1618220179428-22790b461013',
            'https://images.unsplash.com/photo-1615874694520-474822394e73',
            'https://images.unsplash.com/photo-1615874959474-d609969a20ed',
            'https://images.unsplash.com/photo-1600121848594-d8644e57abab',
            'https://images.unsplash.com/photo-1600210491892-03d54c0aaf87',
            'https://images.unsplash.com/photo-1600566752355-35792bedcfea',
            'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c',
            'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3',
            'https://images.unsplash.com/photo-1600607687644-c7171b42498f',
            'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace',
            'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6',
            'https://images.unsplash.com/photo-1616486029423-aaa4789e8c9a',
            'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0',
            'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d',
            'https://images.unsplash.com/photo-1600573472591-ee6b68d14c68',
            'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea',
            'https://images.unsplash.com/photo-1600121848594-d8644e57abab',
            'https://images.unsplash.com/photo-1618220179428-22790b461013',
            'https://images.unsplash.com/photo-1615874694520-474822394e73',
            'https://images.unsplash.com/photo-1615874959474-d609969a20ed',
            'https://images.unsplash.com/photo-1600210491892-03d54c0aaf87',
            'https://images.unsplash.com/photo-1600566752355-35792bedcfea',
            'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c',
            'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3',
            'https://images.unsplash.com/photo-1600607687644-c7171b42498f',
            'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace',
            'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6',
            'https://images.unsplash.com/photo-1616486029423-aaa4789e8c9a',
            'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0',
            'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d',
            'https://images.unsplash.com/photo-1600573472591-ee6b68d14c68',
            'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea',
            'https://images.unsplash.com/photo-1600121848594-d8644e57abab',
            'https://images.unsplash.com/photo-1618220179428-22790b461013',
            'https://images.unsplash.com/photo-1615874694520-474822394e73',
            'https://images.unsplash.com/photo-1615874959474-d609969a20ed',
            'https://images.unsplash.com/photo-1600210491892-03d54c0aaf87',
            'https://images.unsplash.com/photo-1600566752355-35792bedcfea',
            'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c',
            'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3',
            'https://images.unsplash.com/photo-1600607687644-c7171b42498f',
            'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace',
            'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6',
            'https://images.unsplash.com/photo-1616486029423-aaa4789e8c9a',
            'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0',
            'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d',
            'https://images.unsplash.com/photo-1600573472591-ee6b68d14c68',
            'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea',
            'https://images.unsplash.com/photo-1600121848594-d8644e57abab',
            'https://images.unsplash.com/photo-1618220179428-22790b461013',
            'https://images.unsplash.com/photo-1615874694520-474822394e73',
            'https://images.unsplash.com/photo-1615874959474-d609969a20ed',
            'https://images.unsplash.com/photo-1600210491892-03d54c0aaf87',
            'https://images.unsplash.com/photo-1600566752355-35792bedcfea',
            'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c',
            'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3',
            'https://images.unsplash.com/photo-1600607687644-c7171b42498f',
        ];

        $amenitiesPool = [
            'High-Speed Wi-Fi',
            'Workspace Desk',
            'Equipped Kitchen',
            'Washer',
            'Heating',
            'Balcony',
            'Smart Lock',
            'Coffee Machine',
        ];

        $photos = array_map(
            fn (string $url): string => "{$url}?auto=format&fit=crop&w=1200&q=80",
            $rawPhotos
        );

        $photosCount = count($photos);
        $counter = 1;

        foreach ($cities as $cityIndex => $cityData) {
            foreach ($styles as $styleIndex => $style) {
                $title = "{$cityData['city']} {$style['label']} #{$counter}";
                $slug = Str::slug("{$cityData['city']}-{$style['label']}-{$counter}");
                $price = round($cityData['base_price'] * $style['mult'], 2);
                $streetNumber = 10 + (($counter * 7) % 140);

                $mainIdx = ($counter - 1) % $photosCount;
                $mainUrl = $photos[$mainIdx];

                $galleryImages = [];
                $step = 1;
                while (count($galleryImages) < 3 && $step < $photosCount) {
                    $candidate = $photos[($mainIdx + ($step * 7)) % $photosCount];
                    if ($candidate !== $mainUrl && !in_array($candidate, $galleryImages, true)) {
                        $galleryImages[] = $candidate;
                    }
                    $step++;
                }

                House::updateOrCreate(
                    ['slug' => $slug],
                    [
                        'title' => $title,
                        'city' => $cityData['city'],
                        'district' => $cityData['district'],
                        'postal_code' => $cityData['postal'],
                        'address' => "{$cityData['street']} {$streetNumber}, {$cityData['postal']} {$cityData['city']}",
                        'property_type' => $style['type'],
                        'price_per_night' => $price,
                        'area_sqm' => $style['sqm'] + ($styleIndex * 4),
                        'bedrooms' => $style['beds'],
                        'bathrooms' => $style['baths'],
                        'max_guests' => $style['guests'],
                        'rating' => round(4.5 + ((($cityIndex + $styleIndex) % 5) * 0.1), 1),
                        'reviews_count' => 14 + (($counter * 9) % 85),
                        'main_image' => $mainUrl,
                        'gallery_images' => $galleryImages,
                        'description' => "Clean, bright {$style['label']} in {$cityData['district']}, {$cityData['city']}. Designed with calm neutral tones, functional workspace, and fast transit access across Germany.",
                        'amenities' => array_slice($amenitiesPool, 0, 5 + ($styleIndex % 4)),
                        'is_featured' => $styleIndex === 0 && $cityIndex < 6,
                    ]
                );

                $counter++;
            }
        }
    }
}