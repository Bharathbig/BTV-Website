package com.btvnews.platform.taxonomy;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface LocalityRepository extends JpaRepository<Locality, Long> {

    @Query("SELECT l FROM Locality l WHERE l.active = true ORDER BY " +
           "CASE l.state " +
           "  WHEN 'Andhra Pradesh' THEN 1 " +
           "  WHEN 'Telangana' THEN 2 " +
           "  WHEN 'National' THEN 3 " +
           "  WHEN 'International' THEN 4 " +
           "  ELSE 5 END, l.name ASC")
    List<Locality> findAllActiveOrdered();

    List<Locality> findByActiveTrueOrderByNameAsc();
}
