from django.db import models
from django.core.validators import MinValueValidator
from django.utils import timezone

class FluidIntake(models.Model):
    target_amount = models.FloatField(
        validators=[MinValueValidator(100)],
        help_text="Target fluid intake amount in milliliters"
    )
    actual_amount = models.FloatField(
        validators=[MinValueValidator(0.0)],
        help_text="Actual fluid intake amount in milliliters"
    )
    created_at = models.DateTimeField(default=timezone.now)
    
    class Meta:
        ordering = ['-created_at']
        
    def __str__(self):
        return f"Intake {self.created_at.strftime('%Y-%m-%d %H:%M')} - Target: {self.target_amount}mL, Actual: {self.actual_amount}mL"
    
    def clean(self):
        from django.core.exceptions import ValidationError
        if self.target_amount <= 0:
            raise ValidationError('Target amount must be greater than 0')
        if self.actual_amount < 0:
            raise ValidationError('Actual amount cannot be negative')

class UserPreferences(models.Model):
    LANGUAGE_CHOICES = [
        ('id', 'Indonesian'),
        ('en', 'English'),
    ]
    
    THEME_CHOICES = [
        ('light', 'Light'),
        ('dark', 'Dark'),
    ]
    
    language = models.CharField(
        max_length=2,
        choices=LANGUAGE_CHOICES,
        default='id'
    )
    theme = models.CharField(
        max_length=5,
        choices=THEME_CHOICES,
        default='light'
    )
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-updated_at']
        
    def __str__(self):
        return f"Preferences - Language: {self.get_language_display()}, Theme: {self.get_theme_display()}"
