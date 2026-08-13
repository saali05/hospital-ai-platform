from .models import Patient, MedicalRecord


class PatientService:

    @staticmethod
    def generate_patient_id():
        last_patient = Patient.objects.order_by("patient_id").last()
        if not last_patient:
            return "PT0001"
        try:
            last_id = int(last_patient.patient_id.replace("PT", ""))
            return f"PT{last_id + 1:04d}"
        except ValueError:
            import uuid
            return f"PT-{uuid.uuid4().hex[:6].upper()}"

    @staticmethod
    def create_patient(**data):
        return Patient.objects.create(**data)

    @staticmethod
    def update_patient(instance, **data):
        for key, value in data.items():
            setattr(instance, key, value)

        instance.save()

        return instance

    @staticmethod
    def delete_patient(instance):
        instance.delete()


class MedicalRecordService:

    @staticmethod
    def create_medical_record(data):
        return MedicalRecord.objects.create(**data)

    @staticmethod
    def update_medical_record(instance, data):
        for key, value in data.items():
            setattr(instance, key, value)
        instance.save()
        return instance