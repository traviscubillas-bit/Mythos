<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class AuthenticationTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_can_view_the_registration_page(): void
    {
        $this->get('/register')
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('auth/register')
            );
    }

    public function test_registration_creates_and_authenticates_a_user_with_a_hashed_password(): void
    {
        $email = 'new-user@example.test';
        $password = 'Mythos!TestPass1234';

        $this->post('/register', [
            'name' => 'New Archive Member',
            'email' => $email,
            'password' => $password,
            'password_confirmation' => $password,
        ])->assertRedirect('/collection');

        $user = User::query()->where('email', $email)->firstOrFail();

        $this->assertAuthenticatedAs($user);
        $this->assertDatabaseHas('users', [
            'id' => $user->id,
            'email' => $email,
        ]);
        $this->assertNotSame($password, $user->password);
        $this->assertTrue(Hash::check($password, $user->password));

        $this->get('/collection')
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('collection/index')
                ->has('favorites', 0)
            );
    }

    public function test_registration_rejects_an_email_address_that_is_already_in_use(): void
    {
        $existingUser = User::factory()->create([
            'email' => 'existing-user@example.test',
        ]);

        $this->from('/register')
            ->post('/register', [
                'name' => 'Duplicate Member',
                'email' => $existingUser->email,
                'password' => 'Mythos!TestPass1234',
                'password_confirmation' => 'Mythos!TestPass1234',
            ])
            ->assertRedirect('/register')
            ->assertSessionHasErrors('email');

        $this->assertDatabaseCount('users', 1);
    }

    public function test_registration_rejects_missing_required_fields(): void
    {
        $this->from('/register')
            ->post('/register', [])
            ->assertRedirect('/register')
            ->assertSessionHasErrors([
                'name',
                'email',
                'password',
                'password_confirmation',
            ]);

        $this->assertDatabaseCount('users', 0);
    }

    public function test_registration_rejects_a_password_confirmation_mismatch(): void
    {
        $this->from('/register')
            ->post('/register', [
                'name' => 'Mismatched Member',
                'email' => 'mismatched-member@example.test',
                'password' => 'Mythos!TestPass1234',
                'password_confirmation' => 'Different!TestPass1234',
            ])
            ->assertRedirect('/register')
            ->assertSessionHasErrors([
                'password',
                'password_confirmation',
            ]);

        $this->assertDatabaseCount('users', 0);
    }

    public function test_registration_rejects_passwords_shorter_than_the_configured_minimum(): void
    {
        $minimumPasswordLength = (int) Password::default()->appliedRules()['min'];
        $weakPassword = str_repeat('a', max(1, $minimumPasswordLength - 1));

        $this->from('/register')
            ->post('/register', [
                'name' => 'Weak Password Member',
                'email' => 'weak-password-member@example.test',
                'password' => $weakPassword,
                'password_confirmation' => $weakPassword,
            ])
            ->assertRedirect('/register')
            ->assertSessionHasErrors('password');

        $this->assertDatabaseCount('users', 0);
    }

    public function test_guests_can_view_the_login_page(): void
    {
        $this->get('/login')
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('auth/login')
            );
    }

    public function test_valid_credentials_authenticate_the_user(): void
    {
        $password = 'Mythos!TestPass1234';
        $user = User::factory()->create([
            'password' => $password,
        ]);

        $this->post('/login', [
            'email' => $user->email,
            'password' => $password,
        ])->assertRedirect('/collection');

        $this->assertAuthenticatedAs($user);

        $this->get('/collection')
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('collection/index')
                ->has('favorites', 0)
            );
    }

    public function test_incorrect_credentials_are_rejected(): void
    {
        $user = User::factory()->create();

        $this->from('/login')
            ->post('/login', [
                'email' => $user->email,
                'password' => 'incorrect-password',
            ])
            ->assertRedirect('/login')
            ->assertSessionHasErrors('email');

        $this->assertGuest();
    }

    public function test_logout_invalidates_the_authenticated_session(): void
    {
        $password = 'Mythos!TestPass1234';
        $user = User::factory()->create([
            'password' => $password,
        ]);

        $this->post('/login', [
            'email' => $user->email,
            'password' => $password,
        ])->assertRedirect('/collection');

        $this->assertAuthenticatedAs($user);
        $this->withSession(['authentication-test-marker' => 'present']);

        $this->post('/logout')
            ->assertRedirect('/login')
            ->assertSessionMissing('authentication-test-marker');

        $this->assertGuest();
        $this->get('/collection')->assertRedirect('/login');
    }
}
