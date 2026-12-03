package com.piyushaquatic.farmapi.api;

import com.piyushaquatic.farmapi.api.AdminDtos.CatalogProductDto;
import com.piyushaquatic.farmapi.service.AdminRecordService;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/catalog")
public class CatalogController {
  private final AdminRecordService service;

  public CatalogController(AdminRecordService service) {
    this.service = service;
  }

  @GetMapping
  public List<CatalogProductDto> getCatalog() {
    return service.getCatalog();
  }

  @GetMapping("/{id}")
  public CatalogProductDto getProduct(@PathVariable String id) {
    return service.getCatalogProduct(id);
  }
}
