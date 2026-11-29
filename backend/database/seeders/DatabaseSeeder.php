<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'outhmane@gmail.com'],
            [
                'name' => 'outhmane',
                'password' => bcrypt('11111111'),
                'role' => 'admin',
            ]
        );

        $this->call([
            HouseSeeder::class,
        ]);
    }
}
