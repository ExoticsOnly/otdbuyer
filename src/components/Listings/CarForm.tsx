import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { manufacturerOptions, statusOptions } from "@/utils/listings";

const CarForm = ({ formData, setFormData }: any) => (
  <div className="space-y-4">
    {/* Thumbnail */}
    <div className="space-y-2">
      <Label htmlFor="thumbnail">Thumbnail</Label>
      <Input
        id="thumbnail"
        type="file"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            setFormData({ ...formData, thumbnail: file });
          }
        }}
      />
    </div>

    {/* Make and VIN */}
    <div className="grid grid-cols-2 gap-4">
      <div className="space-y-2">
        <Label>Make</Label>
        <Select
          value={formData.make}
          onValueChange={(value) => setFormData({ ...formData, make: value })}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select make" />
          </SelectTrigger>
          <SelectContent>
            {manufacturerOptions.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.text}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="vin">VIN Number</Label>
        <Input
          id="vin"
          value={formData.vin || ""}
          onChange={(e) => setFormData({ ...formData, vin: e.target.value })}
        />
      </div>
    </div>

    {/* Stock and Model */}
    <div className="grid grid-cols-2 gap-4">
      <div className="space-y-2">
        <Label htmlFor="stock">Stock Number</Label>
        <Input
          id="stock"
          type="number"
          value={formData.stock || ""}
          onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="model">Model</Label>
        <Input
          id="model"
          value={formData.model || ""}
          onChange={(e) => setFormData({ ...formData, model: e.target.value })}
        />
      </div>
    </div>

    {/* Year and Mileage */}
    <div className="grid grid-cols-2 gap-4">
      <div className="space-y-2">
        <Label htmlFor="year">Year</Label>
        <Input
          id="year"
          type="number"
          value={formData.year || ""}
          onChange={(e) => setFormData({ ...formData, year: e.target.value })}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="mileage">Mileage</Label>
        <Input
          id="mileage"
          type="number"
          value={formData.mileage || ""}
          onChange={(e) =>
            setFormData({ ...formData, mileage: e.target.value })
          }
        />
      </div>
    </div>

    {/* Listing Price and OTD Price */}
    <div className="grid grid-cols-2 gap-4">
      <div className="space-y-2">
        <Label htmlFor="listingPrice">Listing Price</Label>
        <Input
          id="listingPrice"
          type="number"
          value={formData.listingPrice || ""}
          onChange={(e) =>
            setFormData({ ...formData, listingPrice: e.target.value })
          }
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="otdPrice">OTD Price</Label>
        <Input
          id="otdPrice"
          type="number"
          value={formData.otdPrice || ""}
          onChange={(e) =>
            setFormData({ ...formData, otdPrice: e.target.value })
          }
        />
      </div>
    </div>

    {/* Date Added and Days Listed */}
    <div className="grid grid-cols-2 gap-4">
      <div className="space-y-2">
        <Label htmlFor="dateAdded">Date Added</Label>
        <Input id="dateAdded" disabled value={formData.dateAdded || ""} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="daysListed">Days Listed</Label>
        <Input id="daysListed" disabled value={formData.daysListed || ""} />
      </div>
    </div>

    {/* Status */}
    <div className="space-y-2">
      <Label>Status</Label>
      <Select
        value={formData.status}
        onValueChange={(value) => setFormData({ ...formData, status: value })}
      >
        <SelectTrigger>
          <SelectValue placeholder="Select status" />
        </SelectTrigger>
        <SelectContent>
          {statusOptions.map((opt) => (
            <SelectItem key={opt.value} value={opt.value}>
              {opt.text}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  </div>
);

export default CarForm;
