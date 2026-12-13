'use client';

import type { FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { EVENT_CATEGORIES, type EventCategory } from '@/types/event.types';

export interface EventFilterValues {
    search: string;
    venue: string;
    category: EventCategory | 'ALL';
    minPrice: string;
    maxPrice: string;
    dateFrom: string;
    dateTo: string;
}

export const INITIAL_EVENT_FILTERS: EventFilterValues = {
    search: '',
    venue: '',
    category: 'ALL',
    minPrice: '',
    maxPrice: '',
    dateFrom: '',
    dateTo: '',
};

interface EventFiltersProps {
    values: EventFilterValues;
    onChange: (next: EventFilterValues) => void;
    onApply: () => void;
    onReset: () => void;
}

/**
 * Full-width horizontal filter card for searching and narrowing events.
 */
export function EventFilters({ values, onChange, onApply, onReset }: EventFiltersProps) {
    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        onApply();
    }

    return (
        <Card className="w-full">
            <CardHeader className="pb-3">
                <CardTitle className="text-base">Filters</CardTitle>
            </CardHeader>

            <form onSubmit={handleSubmit}>
                <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-4">
                    <div className="space-y-1.5 lg:col-span-2">
                        <Label htmlFor="filter-search">Search</Label>
                        <Input
                            id="filter-search"
                            placeholder="Event name..."
                            value={values.search}
                            onChange={(e) => onChange({ ...values, search: e.target.value })}
                        />
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="filter-category">Category</Label>
                        <Select
                            value={values.category}
                            onValueChange={(val) =>
                                onChange({ ...values, category: val as EventCategory | 'ALL' })
                            }
                        >
                            <SelectTrigger id="filter-category" className="w-full">
                                <SelectValue placeholder="All Categories" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="ALL">All Categories</SelectItem>
                                {EVENT_CATEGORIES.map((cat) => (
                                    <SelectItem key={cat} value={cat}>
                                        {cat}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="filter-venue">Venue</Label>
                        <Input
                            id="filter-venue"
                            placeholder="City or hall..."
                            value={values.venue}
                            onChange={(e) => onChange({ ...values, venue: e.target.value })}
                        />
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="filter-min-price">Min Price</Label>
                        <Input
                            id="filter-min-price"
                            type="number"
                            min="0"
                            placeholder="0"
                            value={values.minPrice}
                            onChange={(e) => onChange({ ...values, minPrice: e.target.value })}
                        />
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="filter-max-price">Max Price</Label>
                        <Input
                            id="filter-max-price"
                            type="number"
                            min="0"
                            placeholder="500"
                            value={values.maxPrice}
                            onChange={(e) => onChange({ ...values, maxPrice: e.target.value })}
                        />
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="filter-date-from">From Date</Label>
                        <Input
                            id="filter-date-from"
                            type="date"
                            value={values.dateFrom}
                            onChange={(e) => onChange({ ...values, dateFrom: e.target.value })}
                        />
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="filter-date-to">To Date</Label>
                        <Input
                            id="filter-date-to"
                            type="date"
                            value={values.dateTo}
                            onChange={(e) => onChange({ ...values, dateTo: e.target.value })}
                        />
                    </div>
                </CardContent>

                <CardFooter className="flex justify-end gap-2 pt-4">
                    <Button type="button" variant="outline" onClick={onReset}>
                        Clear All
                    </Button>
                    <Button type="submit">Apply</Button>
                </CardFooter>
            </form>
        </Card>
    );
}
