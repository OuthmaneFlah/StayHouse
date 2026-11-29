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
                'password' => bcrypt('password123'),
                'role' => 'admin',
            ]
        );

        $this->call([
            HouseSeeder::class,
        ]);
    }
}