import { afterEach, describe, expect, it, vi } from 'vitest'
import { DeleteImageScenario } from '../../../__test__/support/image/DeleteImageScenario'
import { IDeleteImageUseCaseOptions, DeleteImageUseCase } from './DeleteImageUseCase'
import { DataPersistenceError, NotFoundError } from '@hatsuportal/platform'
import * as Fixture from '../../../__test__/testFactory'
import { ImageLookupService } from '../../services/image/ImageLookupService'
import { ImageApplicationMapper } from '../../mappers/ImageApplicationMapper'

describe('DeleteImageUseCase', () => {
  afterEach(() => vi.restoreAllMocks())

  const baseInput = (userId: string, imageId: string): IDeleteImageUseCaseOptions => ({
    deletedById: userId,
    deleteImageInput: { imageId },
    imageDeleted: vi.fn()
  })

  it('should delete image successfully and call imageDeleted with ImageDTO', async ({ unitFixture }) => {
    const scenario = await DeleteImageScenario.given()
      .withExistingImage()
      .whenExecutedWithInput(baseInput(unitFixture.sampleUserId, unitFixture.sampleImageId))

    scenario.thenOutputBoundaryCalled('imageDeleted', expect.any(Object))
  })

  it('should throw when image not found', async ({ unitFixture }) => {
    const scenario = await DeleteImageScenario.given()
      .withoutExistingImage()
      .expectErrorOfType(NotFoundError)
      .whenExecutedWithInput(baseInput(unitFixture.sampleUserId, unitFixture.sampleImageId))

    scenario.thenOutputBoundaryNotCalled('imageDeleted')
  })

  it('should not call output boundary when repository fails', async ({ unitFixture }) => {
    const scenario = await DeleteImageScenario.given()
      .withExistingImage()
      .persistenceServiceWillReject(['deleteImageMetadata'], new DataPersistenceError('DB fail'))
      .expectErrorOfType(DataPersistenceError)
      .whenExecutedWithInput(baseInput(unitFixture.sampleUserId, unitFixture.sampleImageId))

    scenario.thenOutputBoundaryNotCalled('imageDeleted')
  })

  it('should not call output boundary when the unit of work fails', async ({ unitFixture }) => {
    const scenario = await DeleteImageScenario.given()
      .withExistingImage()
      .transactionWillReject(new Error('Unit of work failure'))
      .expectErrorOfType(Error)
      .whenExecutedWithInput(baseInput(unitFixture.sampleUserId, unitFixture.sampleImageId))

    scenario.thenOutputBoundaryNotCalled('imageDeleted')
  })

  it('deletes when metadata exists but storage file is missing', async ({ unitFixture }) => {
    const imageRepository = Fixture.imageRepositoryMock()
    const imageStorageService = Fixture.imageStorageServiceMock()
    imageRepository.findById.mockResolvedValue(Fixture.imageMetadataDTO())
    imageStorageService.getImage.mockRejectedValue(new Error('ENOENT'))

    const lookupService = new ImageLookupService(imageRepository, imageStorageService, new ImageApplicationMapper())
    const persistenceService = Fixture.imagePersistenceServiceMock()
    const unitOfWork = Fixture.unitOfWorkMock(Fixture.domainEventServiceMock())
    const imageDeleted = vi.fn()

    const useCase = new DeleteImageUseCase(lookupService, persistenceService, new ImageApplicationMapper(), unitOfWork)

    await useCase.execute({ ...baseInput(unitFixture.sampleUserId, unitFixture.sampleImageId), imageDeleted })

    expect(imageDeleted).toHaveBeenCalled()
    expect(persistenceService.deleteImageMetadata).toHaveBeenCalled()
    expect(persistenceService.deleteImageFiles).toHaveBeenCalled()
    expect(imageStorageService.getImage).not.toHaveBeenCalled()
  })
})
