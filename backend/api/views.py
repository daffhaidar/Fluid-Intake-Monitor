from django.shortcuts import render
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from rest_framework.views import APIView
from .models import FluidIntake, UserPreferences
from .serializers import FluidIntakeSerializer, UserPreferencesSerializer

# Create your views here.

@api_view(['GET'])
def health_check(request):
    """Simple health check endpoint to verify API is working"""
    return Response({
        'status': 'ok',
        'message': 'Fluid Intake Monitor API is running'
    })

class FluidIntakeView(APIView):
    def get(self, request):
        """Get fluid intake history"""
        try:
            intakes = FluidIntake.objects.all()[:10]  # Get latest 10 records
            serializer = FluidIntakeSerializer(intakes, many=True)
            return Response(serializer.data)
        except Exception as e:
            return Response(
                {'error': 'Internal server error', 'detail': str(e)}, 
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
    def post(self, request):
        """Submit new fluid intake data"""
        try:
            serializer = FluidIntakeSerializer(data=request.data)
            if serializer.is_valid():
                fluid_intake = serializer.save()
                return Response(serializer.data, status=status.HTTP_201_CREATED)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response(
                {'error': 'Internal server error', 'detail': str(e)}, 
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

class LatestFluidIntakeView(APIView):
    def get(self, request):
        """Get the latest fluid intake entry"""
        try:
            latest_intake = FluidIntake.objects.first()
            if latest_intake:
                serializer = FluidIntakeSerializer(latest_intake)
                return Response(serializer.data)
            return Response(
                {'message': 'No fluid intake records found'}, 
                status=status.HTTP_404_NOT_FOUND
            )
        except Exception as e:
            return Response(
                {'error': 'Internal server error', 'detail': str(e)}, 
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

class UserPreferencesView(APIView):
    def get(self, request):
        """Get user preferences"""
        try:
            preferences = UserPreferences.objects.first()
            if preferences:
                serializer = UserPreferencesSerializer(preferences)
                return Response(serializer.data)
            # Return default preferences if none exist
            return Response({
                'language': 'id',
                'theme': 'light'
            })
        except Exception as e:
            return Response(
                {'error': 'Internal server error', 'detail': str(e)}, 
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
    def post(self, request):
        """Create or update user preferences"""
        try:
            # Get existing preferences or create new
            preferences = UserPreferences.objects.first()
            if preferences:
                serializer = UserPreferencesSerializer(preferences, data=request.data, partial=True)
            else:
                serializer = UserPreferencesSerializer(data=request.data)
            
            if serializer.is_valid():
                preferences = serializer.save()
                return Response(serializer.data, status=status.HTTP_200_OK)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response(
                {'error': 'Internal server error', 'detail': str(e)}, 
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )