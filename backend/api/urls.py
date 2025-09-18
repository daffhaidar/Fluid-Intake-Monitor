from django.urls import path
from . import views

urlpatterns = [
    path('health/', views.health_check, name='health-check'),
    path('fluid-intake/', views.FluidIntakeView.as_view(), name='fluid-intake'),
    path('fluid-intake/latest/', views.LatestFluidIntakeView.as_view(), name='latest-fluid-intake'),
    path('preferences/', views.UserPreferencesView.as_view(), name='user-preferences'),
]