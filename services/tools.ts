import { FunctionDeclaration, Type } from "@google/genai";

// 1. Patient Management Sub-Agent
export const patientManagementTool: FunctionDeclaration = {
  name: 'Patient_Management',
  description: 'Mengelola penerimaan (admission) dan pemulangan (discharge) pasien, serta permintaan informasi umum pasien. Gunakan ini untuk update status pasien atau registrasi.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      action: {
        type: Type.STRING,
        description: 'Tindakan yang dilakukan: "admission", "discharge", atau "info".',
        enum: ["admission", "discharge", "info"]
      },
      patientName: {
        type: Type.STRING,
        description: 'Nama pasien.',
      },
      details: {
        type: Type.STRING,
        description: 'Detail tambahan seperti alasan masuk atau nomor kamar.',
      }
    },
    required: ['action', 'patientName'],
  },
};

// 2. Appointment Scheduling Sub-Agent
export const appointmentSchedulingTool: FunctionDeclaration = {
  name: 'Appointment_Scheduling',
  description: 'Memfasilitasi pemesanan, penjadwalan ulang, dan pembatalan janji temu untuk pasien.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      action: {
        type: Type.STRING,
        description: 'Tindakan: "book", "reschedule", "cancel".',
        enum: ["book", "reschedule", "cancel"]
      },
      patientName: {
        type: Type.STRING,
        description: 'Nama pasien.',
      },
      doctorSpecialty: {
        type: Type.STRING,
        description: 'Spesialisasi dokter atau nama dokter (jika ada).',
      },
      preferredTime: {
        type: Type.STRING,
        description: 'Waktu yang diinginkan untuk janji temu.',
      }
    },
    required: ['action', 'patientName'],
  },
};

// 3. Medical Records Sub-Agent
export const medicalRecordsTool: FunctionDeclaration = {
  name: 'Medical_Records',
  description: 'Menyediakan akses ke riwayat medis pasien, hasil tes, dan diagnosis. SANGAT RAHASIA.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      queryType: {
        type: Type.STRING,
        description: 'Jenis data: "history", "test_results", "diagnosis".',
        enum: ["history", "test_results", "diagnosis"]
      },
      patientName: {
        type: Type.STRING,
        description: 'Nama pasien.',
      },
      recordId: {
        type: Type.STRING,
        description: 'ID rekam medis (opsional/jika ada).',
      }
    },
    required: ['queryType', 'patientName'],
  },
};

// 4. Billing and Insurance Sub-Agent
export const billingInsuranceTool: FunctionDeclaration = {
  name: 'Billing_and_Insurance',
  description: 'Mengelola penagihan pasien, klaim asuransi, dan pemrosesan pembayaran.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      action: {
        type: Type.STRING,
        description: 'Tindakan: "create_invoice", "check_insurance", "process_payment".',
        enum: ["create_invoice", "check_insurance", "process_payment"]
      },
      patientName: {
        type: Type.STRING,
        description: 'Nama pasien.',
      },
      insuranceProvider: {
        type: Type.STRING,
        description: 'Nama penyedia asuransi (jika relevan).',
      }
    },
    required: ['action', 'patientName'],
  },
};

export const allTools = [
  patientManagementTool,
  appointmentSchedulingTool,
  medicalRecordsTool,
  billingInsuranceTool
];

// Mock execution logic for the tools (Since we don't have a real hospital backend)
export const executeMockTool = async (name: string, args: any): Promise<any> => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 1000));

  console.log(`[MockBackend] Executing ${name} with`, args);

  switch (name) {
    case 'Patient_Management':
      if (args.action === 'admission') return { status: 'success', msg: `Pasien ${args.patientName} berhasil didaftarkan untuk rawat inap.` };
      if (args.action === 'discharge') return { status: 'success', msg: `Proses pemulangan untuk ${args.patientName} telah dimulai.` };
      return { status: 'info', data: { name: args.patientName, room: '204B', condition: 'Stable' } };

    case 'Appointment_Scheduling':
      if (args.action === 'book') return { status: 'confirmed', msg: `Janji temu dengan ${args.doctorSpecialty || 'Dokter Umum'} untuk ${args.patientName} pada ${args.preferredTime || 'besok pagi'} berhasil dibuat.` };
      if (args.action === 'cancel') return { status: 'cancelled', msg: `Janji temu untuk ${args.patientName} berhasil dibatalkan.` };
      return { status: 'rescheduled', msg: `Janji temu dijadwalkan ulang.` };

    case 'Medical_Records':
      // In a real app, this would require authentication/authorization
      return { 
        status: 'accessed', 
        authorized: true, 
        data: `[TERENKRIPSI] Riwayat untuk ${args.patientName}: Tekanan darah normal, Riwayat alergi penisilin. Diagnosis terakhir: Flu Musiman.` 
      };

    case 'Billing_and_Insurance':
      if (args.action === 'check_insurance') return { status: 'verified', coverage: '80%', provider: args.insuranceProvider || 'BPJS' };
      return { status: 'processed', invoiceId: 'INV-99283', amount: 'Rp 1.500.000', paymentStatus: 'Pending' };

    default:
      return { error: 'Unknown tool' };
  }
};