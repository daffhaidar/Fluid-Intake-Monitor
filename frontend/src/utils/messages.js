// Bilingual message mapping for the application
export const messages = {
  // App title and header
  appTitle: {
    id: "Monitor Asupan Cairan",
    en: "Fluid Intake Monitor",
  },

  // Form labels and placeholders
  targetAmount: {
    id: "Target Asupan (mL)",
    en: "Target Intake (mL)",
  },
  actualAmount: {
    id: "Asupan Aktual (mL)",
    en: "Actual Intake (mL)",
  },
  targetPlaceholder: {
    id: "Masukkan target asupan cairan (mL)",
    en: "Enter target fluid intake (mL)",
  },
  actualPlaceholder: {
    id: "Masukkan asupan cairan aktual (mL)",
    en: "Enter actual fluid intake (mL)",
  },
  submitButton: {
    id: "Cek Asupan",
    en: "Check Intake",
  },

  // Validation messages
  validation: {
    required: {
      id: "Field ini wajib diisi",
      en: "This field is required",
    },
    positiveNumber: {
      id: "Nilai harus minimal 100 mL",
      en: "Value must be at least 100 mL",
    },
    nonNegative: {
      id: "Nilai tidak boleh negatif",
      en: "Value cannot be negative",
    },
  },

  // Result messages (these will come from backend)
  results: {
    kurang: {
      id: "Asupan cairan Anda masih kurang dari target. Perbanyak minum air!",
      en: "Your fluid intake is still below target. Drink more water!",
    },
    sama: {
      id: "Selamat! Asupan cairan Anda sudah sesuai target.",
      en: "Congratulations! Your fluid intake meets the target.",
    },
    lebih: {
      id: "Asupan cairan Anda melebihi target. Tetap jaga keseimbangan!",
      en: "Your fluid intake exceeds the target. Keep maintaining balance!",
    },
  },

  // Loading and error states
  loading: {
    id: "Memproses...",
    en: "Processing...",
  },
  error: {
    network: {
      id: "Terjadi kesalahan jaringan. Periksa koneksi internet Anda dan coba lagi.",
      en: "Network error occurred. Check your internet connection and try again.",
    },
    server: {
      id: "Terjadi kesalahan server. Silakan coba lagi nanti.",
      en: "Server error occurred. Please try again later.",
    },
    validation: {
      id: "Data yang dimasukkan tidak valid. Periksa kembali input Anda.",
      en: "Invalid data entered. Please check your input.",
    },
    notFound: {
      id: "Data tidak ditemukan.",
      en: "Data not found.",
    },
    timeout: {
      id: "Permintaan timeout. Silakan coba lagi.",
      en: "Request timeout. Please try again.",
    },
    retry: {
      id: "Mencoba ulang...",
      en: "Retrying...",
    },
    maxRetries: {
      id: "Maksimal percobaan tercapai. Silakan coba lagi nanti.",
      en: "Maximum retry attempts reached. Please try again later.",
    },
  },

  // Progress indicators
  progress: {
    percentage: {
      id: "dari target",
      en: "of target",
    },
    achieved: {
      id: "Tercapai",
      en: "Achieved",
    },
  },

  // Status messages
  status: {
    insufficient: {
      id: "Asupan Kurang",
      en: "Insufficient Intake",
    },
    perfect: {
      id: "Target Tercapai",
      en: "Target Achieved",
    },
    excessive: {
      id: "Asupan Berlebih",
      en: "Excessive Intake",
    },
  },

  // Labels
  labels: {
    target: {
      id: "Target",
      en: "Target",
    },
    actual: {
      id: "Aktual",
      en: "Actual",
    },
    difference: {
      id: "Selisih",
      en: "Difference",
    },
  },

  // Accessibility labels
  accessibility: {
    skipToMain: {
      id: "Lewati ke konten utama",
      en: "Skip to main content",
    },
    skipToTitle: {
      id: "Lewati ke judul",
      en: "Skip to title",
    },
    closeError: {
      id: "Tutup pesan error",
      en: "Close error message",
    },
    required: {
      id: "wajib diisi",
      en: "required",
    },
    switchLanguage: {
      id: "Ganti bahasa",
      en: "Switch language",
    },
    switchTheme: {
      id: "Ganti tema",
      en: "Switch theme",
    },
    currentLanguage: {
      id: "Bahasa saat ini",
      en: "Current language",
    },
    currentTheme: {
      id: "Tema saat ini",
      en: "Current theme",
    },
    lightMode: {
      id: "Mode terang",
      en: "Light mode",
    },
    darkMode: {
      id: "Mode gelap",
      en: "Dark mode",
    },
    keyboardInstructions: {
      id: "Gunakan Tab untuk navigasi keyboard, Enter atau Space untuk mengaktifkan tombol",
      en: "Use Tab for keyboard navigation, Enter or Space to activate buttons",
    },
  },
};

// Helper function to get message by key and language
export const getMessage = (key, language = "id") => {
  const keys = key.split(".");
  let message = messages;

  for (const k of keys) {
    message = message[k];
    if (!message) return key; // Return key if not found
  }

  return message[language] || message["id"] || key;
};
