class FluidIntakeService:
    """Service class for fluid intake business logic"""
    
    # Bilingual message mapping
    MESSAGES = {
        'kurang': {
            'id': 'Asupan cairan Anda masih kurang dari target. Perbanyak minum air!',
            'en': 'Your fluid intake is still below target. Drink more water!'
        },
        'sama': {
            'id': 'Selamat! Asupan cairan Anda sudah sesuai target.',
            'en': 'Congratulations! Your fluid intake meets the target.'
        },
        'lebih': {
            'id': 'Asupan cairan Anda melebihi target. Tetap jaga keseimbangan!',
            'en': 'Your fluid intake exceeds the target. Keep maintaining balance!'
        }
    }
    
    @staticmethod
    def compare_intake(target_amount, actual_amount, language='id'):
        """
        Compare actual fluid intake with target amount
        
        Args:
            target_amount (float): Target fluid intake in milliliters
            actual_amount (float): Actual fluid intake in milliliters
            language (str): Language code ('id' or 'en')
            
        Returns:
            dict: Contains status, message, and percentage
        """
        if not isinstance(target_amount, (int, float)) or not isinstance(actual_amount, (int, float)):
            raise ValueError("Target and actual amounts must be numeric")
        
        if target_amount <= 0:
            raise ValueError("Target amount must be greater than 0")
        
        if actual_amount < 0:
            raise ValueError("Actual amount cannot be negative")
        
        # Calculate percentage
        percentage = (actual_amount / target_amount) * 100
        
        # Determine status and get appropriate message
        if actual_amount < target_amount:
            status = 'kurang'
        elif actual_amount == target_amount:
            status = 'sama'
        else:
            status = 'lebih'
        
        # Get message in requested language
        message = FluidIntakeService.MESSAGES[status].get(language, 
                  FluidIntakeService.MESSAGES[status]['id'])
        
        return {
            'status': status,
            'message': message,
            'percentage': round(percentage, 1),
            'target_amount': target_amount,
            'actual_amount': actual_amount
        }