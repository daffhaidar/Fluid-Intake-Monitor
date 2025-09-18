from rest_framework import serializers
from .models import FluidIntake, UserPreferences

class FluidIntakeSerializer(serializers.ModelSerializer):
    class Meta:
        model = FluidIntake
        fields = ['id', 'target_amount', 'actual_amount', 'created_at']
        read_only_fields = ['id', 'created_at']
    
    def validate_target_amount(self, value):
        if value <= 0:
            raise serializers.ValidationError("Target amount must be greater than 0")
        return value
    
    def validate_actual_amount(self, value):
        if value < 0:
            raise serializers.ValidationError("Actual amount cannot be negative")
        return value

class UserPreferencesSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserPreferences
        fields = ['id', 'language', 'theme', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']