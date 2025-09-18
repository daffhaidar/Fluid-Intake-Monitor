from django.test import TestCase
from django.core.exceptions import ValidationError
from django.urls import reverse
from rest_framework.test import APITestCase
from rest_framework import status
import json
from .models import FluidIntake, UserPreferences
from .services import FluidIntakeService

class FluidIntakeModelTest(TestCase):
    def test_create_fluid_intake(self):
        """Test creating a fluid intake record"""
        intake = FluidIntake.objects.create(
            target_amount=2000.0,
            actual_amount=1500.0
        )
        self.assertEqual(intake.target_amount, 2000.0)
        self.assertEqual(intake.actual_amount, 1500.0)
        self.assertIsNotNone(intake.created_at)
    
    def test_fluid_intake_string_representation(self):
        """Test string representation of FluidIntake model"""
        intake = FluidIntake.objects.create(
            target_amount=2000.0,
            actual_amount=1500.0
        )
        self.assertIn("Target: 2000.0mL", str(intake))
        self.assertIn("Actual: 1500.0mL", str(intake))

class UserPreferencesModelTest(TestCase):
    def test_create_user_preferences(self):
        """Test creating user preferences"""
        prefs = UserPreferences.objects.create(
            language='en',
            theme='dark'
        )
        self.assertEqual(prefs.language, 'en')
        self.assertEqual(prefs.theme, 'dark')
    
    def test_default_preferences(self):
        """Test default preference values"""
        prefs = UserPreferences.objects.create()
        self.assertEqual(prefs.language, 'id')
        self.assertEqual(prefs.theme, 'light')

class FluidIntakeServiceTest(TestCase):
    def test_compare_intake_kurang(self):
        """Test comparison when actual is less than target"""
        result = FluidIntakeService.compare_intake(2000.0, 1500.0, 'id')
        self.assertEqual(result['status'], 'kurang')
        self.assertEqual(result['percentage'], 75.0)
        self.assertIn('kurang', result['message'])
    
    def test_compare_intake_sama(self):
        """Test comparison when actual equals target"""
        result = FluidIntakeService.compare_intake(2000.0, 2000.0, 'en')
        self.assertEqual(result['status'], 'sama')
        self.assertEqual(result['percentage'], 100.0)
        self.assertIn('meets', result['message'])
    
    def test_compare_intake_lebih(self):
        """Test comparison when actual exceeds target"""
        result = FluidIntakeService.compare_intake(2000.0, 2500.0, 'id')
        self.assertEqual(result['status'], 'lebih')
        self.assertEqual(result['percentage'], 125.0)
        self.assertIn('melebihi', result['message'])
    
    def test_compare_intake_english_messages(self):
        """Test English language messages"""
        result = FluidIntakeService.compare_intake(2000.0, 1500.0, 'en')
        self.assertIn('below target', result['message'])
    
    def test_compare_intake_invalid_input(self):
        """Test error handling for invalid inputs"""
        with self.assertRaises(ValueError):
            FluidIntakeService.compare_intake(-1, 1500.0)
        
        with self.assertRaises(ValueError):
            FluidIntakeService.compare_intake(2000.0, -500.0)
        
        with self.assertRaises(ValueError):
            FluidIntakeService.compare_intake("invalid", 1500.0)


class FluidIntakeAPITest(APITestCase):
    def setUp(self):
        """Set up test data"""
        self.valid_data = {
            'target_amount': 2000.0,
            'actual_amount': 1500.0
        }
        self.invalid_data = {
            'target_amount': 50.0,  # Below minimum of 100mL
            'actual_amount': 1500.0
        }

    def test_submit_fluid_intake_success(self):
        """Test successful fluid intake submission"""
        url = reverse('fluid-intake')
        response = self.client.post(url, self.valid_data, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['target_amount'], 2000.0)
        self.assertEqual(response.data['actual_amount'], 1500.0)
        self.assertIn('id', response.data)
        self.assertIn('created_at', response.data)

    def test_submit_fluid_intake_validation_error(self):
        """Test fluid intake submission with invalid data"""
        url = reverse('fluid-intake')
        response = self.client.post(url, self.invalid_data, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('target_amount', response.data)

    def test_submit_fluid_intake_missing_fields(self):
        """Test fluid intake submission with missing fields"""
        url = reverse('fluid-intake')
        response = self.client.post(url, {}, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('target_amount', response.data)
        self.assertIn('actual_amount', response.data)

    def test_get_latest_intake_success(self):
        """Test getting latest fluid intake when data exists"""
        # Create test data
        FluidIntake.objects.create(target_amount=2000.0, actual_amount=1800.0)
        FluidIntake.objects.create(target_amount=2500.0, actual_amount=2000.0)
        
        url = reverse('latest-fluid-intake')
        response = self.client.get(url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        # Should return the latest entry (2500.0, 2000.0)
        self.assertEqual(response.data['target_amount'], 2500.0)
        self.assertEqual(response.data['actual_amount'], 2000.0)

    def test_get_latest_intake_no_data(self):
        """Test getting latest fluid intake when no data exists"""
        url = reverse('latest-fluid-intake')
        response = self.client.get(url)
        
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
        self.assertIn('message', response.data)

    def test_health_check(self):
        """Test health check endpoint"""
        url = reverse('health-check')
        response = self.client.get(url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['status'], 'ok')


class UserPreferencesAPITest(APITestCase):
    def setUp(self):
        """Set up test data"""
        self.valid_preferences = {
            'language': 'en',
            'theme': 'dark'
        }

    def test_get_preferences_default(self):
        """Test getting preferences when none exist (should return defaults)"""
        url = reverse('user-preferences')
        response = self.client.get(url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['language'], 'id')
        self.assertEqual(response.data['theme'], 'light')

    def test_set_preferences_create(self):
        """Test creating new preferences"""
        url = reverse('user-preferences')
        response = self.client.post(url, self.valid_preferences, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['language'], 'en')
        self.assertEqual(response.data['theme'], 'dark')

    def test_set_preferences_update(self):
        """Test updating existing preferences"""
        # Create initial preferences
        UserPreferences.objects.create(language='id', theme='light')
        
        url = reverse('user-preferences')
        response = self.client.post(url, self.valid_preferences, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['language'], 'en')
        self.assertEqual(response.data['theme'], 'dark')
        
        # Verify only one preferences object exists
        self.assertEqual(UserPreferences.objects.count(), 1)

    def test_set_preferences_partial_update(self):
        """Test partial update of preferences"""
        # Create initial preferences
        UserPreferences.objects.create(language='id', theme='light')
        
        url = reverse('user-preferences')
        response = self.client.post(url, {'language': 'en'}, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['language'], 'en')
        self.assertEqual(response.data['theme'], 'light')  # Should remain unchanged

    def test_set_preferences_invalid_language(self):
        """Test setting preferences with invalid language"""
        url = reverse('user-preferences')
        invalid_data = {'language': 'fr', 'theme': 'dark'}
        response = self.client.post(url, invalid_data, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('language', response.data)

    def test_set_preferences_invalid_theme(self):
        """Test setting preferences with invalid theme"""
        url = reverse('user-preferences')
        invalid_data = {'language': 'en', 'theme': 'purple'}
        response = self.client.post(url, invalid_data, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('theme', response.data)


class ModelValidationTest(TestCase):
    def test_fluid_intake_model_clean_method(self):
        """Test FluidIntake model clean method validation"""
        # Test negative target amount
        intake = FluidIntake(target_amount=-100.0, actual_amount=1500.0)
        with self.assertRaises(ValidationError):
            intake.clean()
        
        # Test negative actual amount
        intake = FluidIntake(target_amount=2000.0, actual_amount=-500.0)
        with self.assertRaises(ValidationError):
            intake.clean()
        
        # Test zero target amount
        intake = FluidIntake(target_amount=0.0, actual_amount=1500.0)
        with self.assertRaises(ValidationError):
            intake.clean()

    def test_fluid_intake_model_validators(self):
        """Test FluidIntake model field validators"""
        # Test creating with invalid data should raise ValidationError
        with self.assertRaises(ValidationError):
            intake = FluidIntake(target_amount=50.0, actual_amount=1500.0)  # Below minimum of 100mL
            intake.full_clean()

    def test_user_preferences_string_representation(self):
        """Test UserPreferences model string representation"""
        prefs = UserPreferences.objects.create(language='en', theme='dark')
        expected_str = "Preferences - Language: English, Theme: Dark"
        self.assertEqual(str(prefs), expected_str)

    def test_user_preferences_ordering(self):
        """Test UserPreferences model ordering"""
        prefs1 = UserPreferences.objects.create(language='id', theme='light')
        prefs2 = UserPreferences.objects.create(language='en', theme='dark')
        
        # Should be ordered by -updated_at, so prefs2 should come first
        preferences = list(UserPreferences.objects.all())
        self.assertEqual(preferences[0], prefs2)
        self.assertEqual(preferences[1], prefs1)