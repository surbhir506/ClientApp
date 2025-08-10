import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { LucideAngularModule } from 'lucide-angular';
import { Calendar, Filter, TrendingUp, Clock, Award } from 'lucide-angular';

@Component({
  selector: 'app-filter-bar',
  templateUrl: './filter-bar.component.html',
  styleUrls: ['./filter-bar.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    MatFormFieldModule,
    MatSelectModule,
    LucideAngularModule
  ]
})
export class FilterBarComponent {
  @Output() sortChanged = new EventEmitter<string>();
  @Output() timeRangeChanged = new EventEmitter<string>();

  selectedSort = 'hot';
  selectedTimeRange = 'all';
  
  filter = Filter;
  calendar = Calendar;
  trendingUp = TrendingUp;
  clock = Clock;
  award = Award;

  sortOptions = [
    { id: 'hot', label: 'Hot', icon: 'trending-up' },
    { id: 'new', label: 'New', icon: 'clock' },
    { id: 'top', label: 'Top', icon: 'award' }
  ];

  timeRanges = [
    { id: 'day', label: 'Today' },
    { id: 'week', label: 'This Week' },
    { id: 'month', label: 'This Month' },
    { id: 'year', label: 'This Year' },
    { id: 'all', label: 'All Time' }
  ];

  onSortChange(sortBy: string): void {
    this.selectedSort = sortBy;
    this.sortChanged.emit(sortBy);
  }

  onTimeRangeChange(timeRange: any): void {
    this.selectedTimeRange = timeRange;
    this.timeRangeChanged.emit(timeRange);
  }
}