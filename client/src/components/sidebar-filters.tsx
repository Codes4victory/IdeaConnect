import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface FiltersState {
  type: string;
  search: string;
  postalCode: string;
}

interface SidebarFiltersProps {
  filters: FiltersState;
  onFiltersChange: (filters: FiltersState) => void;
}

export function SidebarFilters({ filters, onFiltersChange }: SidebarFiltersProps) {
  const updateFilter = (key: keyof FiltersState, value: string) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 sticky top-8">
      <h3 className="text-lg font-semibold text-slate-900 mb-4">Filters</h3>
      
      {/* Search */}
      <div className="mb-6">
        <Label className="block text-sm font-medium text-slate-700 mb-2">Search</Label>
        <div className="relative">
          <Input 
            type="text" 
            placeholder="Search posts..." 
            value={filters.search}
            onChange={(e) => updateFilter("search", e.target.value)}
            className="pl-10"
            data-testid="input-search"
          />
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
        </div>
      </div>

      {/* Post Type Filter */}
      <div className="mb-6">
        <Label className="block text-sm font-medium text-slate-700 mb-3">Post Type</Label>
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <Checkbox 
              id="all-types" 
              checked={filters.type === "all"}
              onCheckedChange={() => updateFilter("type", "all")}
              data-testid="checkbox-all-types"
            />
            <Label htmlFor="all-types" className="text-sm text-slate-600">All Types</Label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox 
              id="offer-type" 
              checked={filters.type === "offer"}
              onCheckedChange={() => updateFilter("type", "offer")}
              data-testid="checkbox-offer-type"
            />
            <Label htmlFor="offer-type" className="text-sm text-slate-600 flex items-center">
              <span className="w-3 h-3 bg-green-500 rounded-full mr-2"></span>
              Offer Ideas
            </Label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox 
              id="question-type" 
              checked={filters.type === "question"}
              onCheckedChange={() => updateFilter("type", "question")}
              data-testid="checkbox-question-type"
            />
            <Label htmlFor="question-type" className="text-sm text-slate-600 flex items-center">
              <span className="w-3 h-3 bg-yellow-500 rounded-full mr-2"></span>
              Ask Questions
            </Label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox 
              id="job-type" 
              checked={filters.type === "job"}
              onCheckedChange={() => updateFilter("type", "job")}
              data-testid="checkbox-job-type"
            />
            <Label htmlFor="job-type" className="text-sm text-slate-600 flex items-center">
              <span className="w-3 h-3 bg-purple-500 rounded-full mr-2"></span>
              Post Jobs
            </Label>
          </div>
        </div>
      </div>

      {/* Location Filter */}
      <div className="mb-6">
        <Label className="block text-sm font-medium text-slate-700 mb-2">Location Filter</Label>
        <Input 
          type="text" 
          placeholder="Enter postal code..." 
          value={filters.postalCode}
          onChange={(e) => updateFilter("postalCode", e.target.value)}
          data-testid="input-location-filter"
        />
        <p className="text-xs text-slate-500 mt-1">Filter by proximity to postal code</p>
      </div>

      {/* Location Range */}
      <div className="mb-6">
        <Label className="block text-sm font-medium text-slate-700 mb-2">Location Range</Label>
        <Select defaultValue="10">
          <SelectTrigger data-testid="select-location-range">
            <SelectValue placeholder="Select range" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="10">Within 10 miles</SelectItem>
            <SelectItem value="25">Within 25 miles</SelectItem>
            <SelectItem value="50">Within 50 miles</SelectItem>
            <SelectItem value="100">Within 100 miles</SelectItem>
            <SelectItem value="nationwide">Nationwide</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Sort Options */}
      <div>
        <Label className="block text-sm font-medium text-slate-700 mb-2">Sort By</Label>
        <Select defaultValue="recent">
          <SelectTrigger data-testid="select-sort-by">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="recent">Most Recent</SelectItem>
            <SelectItem value="relevant">Most Relevant</SelectItem>
            <SelectItem value="nearest">Nearest Location</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
