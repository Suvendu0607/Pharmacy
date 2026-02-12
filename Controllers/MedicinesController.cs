using Microsoft.AspNetCore.Mvc;
using PharmacyAPI.Data;
using PharmacyAPI.Models;

namespace PharmacyAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class MedicinesController : ControllerBase
    {
        private readonly JsonDataService _dataService;

        public MedicinesController(JsonDataService dataService)
        {
            _dataService = dataService;
        }

        [HttpGet]
        public ActionResult<IEnumerable<MedicineDto>> GetMedicines([FromQuery] string? search = null)
        {
            var medicines = _dataService.GetMedicines();

            if (!string.IsNullOrWhiteSpace(search))
            {
                medicines = medicines
                    .Where(m => m.FullName.Contains(search, StringComparison.OrdinalIgnoreCase))
                    .ToList();
            }

            var medicineDtos = medicines.Select(m => new MedicineDto
            {
                Id = m.Id,
                FullName = m.FullName,
                ExpiryDate = m.ExpiryDate,
                Quantity = m.Quantity,
                Price = m.Price,
                Brand = m.Brand,
                DaysToExpiry = (m.ExpiryDate - DateTime.Now).Days,
                ColorIndicator = GetColorIndicator(m)
            }).ToList();

            return Ok(medicineDtos);
        }

        [HttpGet("{id}")]
        public ActionResult<Medicine> GetMedicine(int id)
        {
            var medicines = _dataService.GetMedicines();
            var medicine = medicines.FirstOrDefault(m => m.Id == id);

            if (medicine == null)
                return NotFound();

            return Ok(medicine);
        }

        [HttpPost]
        public ActionResult<Medicine> AddMedicine([FromBody] Medicine medicine)
        {
            var medicines = _dataService.GetMedicines();
            medicine.Id = medicines.Any() ? medicines.Max(m => m.Id) + 1 : 1;
            medicines.Add(medicine);
            _dataService.SaveMedicines(medicines);

            return CreatedAtAction(nameof(GetMedicine), new { id = medicine.Id }, medicine);
        }

        [HttpPut("{id}")]
        public ActionResult UpdateMedicine(int id, [FromBody] Medicine updatedMedicine)
        {
            var medicines = _dataService.GetMedicines();
            var medicine = medicines.FirstOrDefault(m => m.Id == id);

            if (medicine == null)
                return NotFound();

            medicine.FullName = updatedMedicine.FullName;
            medicine.Notes = updatedMedicine.Notes;
            medicine.ExpiryDate = updatedMedicine.ExpiryDate;
            medicine.Quantity = updatedMedicine.Quantity;
            medicine.Price = updatedMedicine.Price;
            medicine.Brand = updatedMedicine.Brand;

            _dataService.SaveMedicines(medicines);

            return NoContent();
        }

        [HttpDelete("{id}")]
        public ActionResult DeleteMedicine(int id)
        {
            var medicines = _dataService.GetMedicines();
            var medicine = medicines.FirstOrDefault(m => m.Id == id);

            if (medicine == null)
                return NotFound();

            medicines.Remove(medicine);
            _dataService.SaveMedicines(medicines);

            return NoContent();
        }

        private string GetColorIndicator(Medicine medicine)
        {
            var daysToExpiry = (medicine.ExpiryDate - DateTime.Now).Days;
            
            // Red for expiry less than 30 days
            if (daysToExpiry < 30)
                return "red";
            
            // Yellow for quantity less than 10
            if (medicine.Quantity < 10)
                return "yellow";

            return "normal";
        }
    }
}
